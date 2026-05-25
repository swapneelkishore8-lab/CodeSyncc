package com.codesync.service;

import com.codesync.dto.InteractiveExecuteResponse;
import com.codesync.dto.InteractiveInputRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;

@Service
@Slf4j
public class InteractiveExecutionService {

    private static final long PROCESS_TIMEOUT_SECONDS = 30;
    private static final long WAIT_POLL_MS = 100;
    private static final long IDLE_THRESHOLD_MS = 250;
    private static final long MAX_WAIT_FOR_OUTPUT_MS = 5000;

    private final Map<String, InteractiveSession> sessions = new ConcurrentHashMap<>();

    public InteractiveExecuteResponse start(String code, String language) {
        cleanupStaleSessions();
        try {
            ExecutionCommands commands = CodeExecutionCommands.prepare(language, code);

            if (commands.compileCmd() != null) {
                ProcessResult compileResult = runBatch(commands.compileCmd(), "", commands.workDir());
                if (compileResult.exitCode != 0) {
                    CodeExecutionCommands.deleteDirectory(commands.workDir());
                    return InteractiveExecuteResponse.builder()
                            .status("Compilation Error")
                            .stderr(compileResult.stderr)
                            .stdout(compileResult.stdout)
                            .output(compileResult.stderr)
                            .waitingForInput(false)
                            .build();
                }
            }

            ProcessBuilder pb = new ProcessBuilder(commands.runCmd());
            pb.directory(commands.workDir());
            Process process = pb.start();

            String sessionId = UUID.randomUUID().toString();
            InteractiveSession session = new InteractiveSession(sessionId, process, commands.workDir());
            sessions.put(sessionId, session);

            startStreamReaders(session);
            return waitAndBuildResponse(session, true);
        } catch (IllegalArgumentException e) {
            return InteractiveExecuteResponse.builder()
                    .status("Error")
                    .output(e.getMessage())
                    .stderr(e.getMessage())
                    .waitingForInput(false)
                    .build();
        } catch (Exception e) {
            log.error("Failed to start interactive execution", e);
            return InteractiveExecuteResponse.builder()
                    .status("Error")
                    .output(e.getMessage())
                    .stderr(e.getMessage())
                    .waitingForInput(false)
                    .build();
        }
    }

    public InteractiveExecuteResponse submitInput(String sessionId, InteractiveInputRequest request) {
        InteractiveSession session = sessions.get(sessionId);
        if (session == null) {
            return InteractiveExecuteResponse.builder()
                    .sessionId(sessionId)
                    .status("Error")
                    .output("Execution session expired. Please run the code again.")
                    .waitingForInput(false)
                    .build();
        }

        try {
            String line = request.getInput() == null ? "" : request.getInput();
            synchronized (session.stdinLock) {
                OutputStream stdin = session.process.getOutputStream();
                stdin.write((line + "\n").getBytes(StandardCharsets.UTF_8));
                stdin.flush();
            }
            session.appendUserInput(line);
            return waitAndBuildResponse(session, false);
        } catch (Exception e) {
            log.error("Failed to submit interactive input", e);
            destroySession(sessionId);
            return InteractiveExecuteResponse.builder()
                    .sessionId(sessionId)
                    .status("Error")
                    .output(e.getMessage())
                    .waitingForInput(false)
                    .build();
        }
    }

    public void destroySession(String sessionId) {
        InteractiveSession session = sessions.remove(sessionId);
        if (session != null) {
            session.destroy();
        }
    }

    private InteractiveExecuteResponse waitAndBuildResponse(InteractiveSession session, boolean isStart) {
        long deadline = System.currentTimeMillis() + (isStart ? 3000 : MAX_WAIT_FOR_OUTPUT_MS);
        long lastOutputSize = -1;
        long idleSince = System.currentTimeMillis();

        while (System.currentTimeMillis() < deadline) {
            if (!session.process.isAlive()) {
                session.waitForReaders(500);
                return buildFinishedResponse(session);
            }

            int currentSize = session.getTotalOutputSize();
            if (currentSize != lastOutputSize) {
                lastOutputSize = currentSize;
                idleSince = System.currentTimeMillis();
            } else if (System.currentTimeMillis() - idleSince >= IDLE_THRESHOLD_MS) {
                return buildWaitingResponse(session);
            }

            try {
                Thread.sleep(WAIT_POLL_MS);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                break;
            }
        }

        if (!session.process.isAlive()) {
            session.waitForReaders(500);
            return buildFinishedResponse(session);
        }

        return buildWaitingResponse(session);
    }

    private InteractiveExecuteResponse buildWaitingResponse(InteractiveSession session) {
        return InteractiveExecuteResponse.builder()
                .sessionId(session.sessionId)
                .stdout(session.getStdout())
                .stderr(session.getStderr())
                .output(session.getCombinedOutput())
                .status("waiting_input")
                .waitingForInput(true)
                .build();
    }

    private InteractiveExecuteResponse buildFinishedResponse(InteractiveSession session) {
        String status = session.process.exitValue() == 0 ? "Accepted" : "Runtime Error";
        String combined = session.getCombinedOutput();
        String output = session.process.exitValue() == 0
                ? (combined.isBlank() ? session.getStdout() : combined)
                : (session.getStderr().isBlank() ? combined : session.getStderr());

        destroySession(session.sessionId);

        return InteractiveExecuteResponse.builder()
                .sessionId(session.sessionId)
                .stdout(session.getStdout())
                .stderr(session.getStderr())
                .output(output.isBlank() ? "No output" : output)
                .status(status)
                .time(session.elapsedMs())
                .waitingForInput(false)
                .build();
    }

    private void startStreamReaders(InteractiveSession session) {
        Thread stdoutThread = new Thread(() -> readStream(session, session.process.getInputStream(), true));
        Thread stderrThread = new Thread(() -> readStream(session, session.process.getErrorStream(), false));
        stdoutThread.setDaemon(true);
        stderrThread.setDaemon(true);
        session.stdoutThread = stdoutThread;
        session.stderrThread = stderrThread;
        stdoutThread.start();
        stderrThread.start();
    }

    private void readStream(InteractiveSession session, InputStream stream, boolean isStdout) {
        byte[] buffer = new byte[1024];
        try {
            int bytesRead;
            while ((bytesRead = stream.read(buffer)) != -1) {
                String chunk = new String(buffer, 0, bytesRead, StandardCharsets.UTF_8);
                if (isStdout) {
                    session.appendStdout(chunk);
                } else {
                    session.appendStderr(chunk);
                }
            }
        } catch (IOException e) {
            if (session.process.isAlive()) {
                log.debug("Stream closed for session {}", session.sessionId);
            }
        }
    }

    private ProcessResult runBatch(String[] cmd, String stdin, File workDir) throws Exception {
        ProcessBuilder pb = new ProcessBuilder(cmd);
        pb.directory(workDir);
        Process process = pb.start();

        try (OutputStream os = process.getOutputStream()) {
            if (stdin != null && !stdin.isEmpty()) {
                os.write(stdin.getBytes(StandardCharsets.UTF_8));
                os.flush();
            }
        }

        boolean finished = process.waitFor(PROCESS_TIMEOUT_SECONDS, TimeUnit.SECONDS);
        if (!finished) {
            process.destroyForcibly();
            return new ProcessResult(124, "", "Time Limit Exceeded");
        }

        return new ProcessResult(
                process.exitValue(),
                readAll(process.getInputStream()),
                readAll(process.getErrorStream())
        );
    }

    private String readAll(InputStream is) throws IOException {
        ByteArrayOutputStream result = new ByteArrayOutputStream();
        byte[] buffer = new byte[1024];
        int length;
        while ((length = is.read(buffer)) != -1) {
            result.write(buffer, 0, length);
        }
        return result.toString(StandardCharsets.UTF_8);
    }

    private void cleanupStaleSessions() {
        long now = System.currentTimeMillis();
        sessions.entrySet().removeIf(entry -> {
            InteractiveSession session = entry.getValue();
            if (now - session.startedAt > TimeUnit.MINUTES.toMillis(10)) {
                session.destroy();
                return true;
            }
            return false;
        });
    }

    private static class InteractiveSession {
        private final String sessionId;
        private final Process process;
        private final File workDir;
        private final long startedAt = System.currentTimeMillis();
        private final StringBuilder stdout = new StringBuilder();
        private final StringBuilder stderr = new StringBuilder();
        private final StringBuilder userInputs = new StringBuilder();
        private final Object stdinLock = new Object();
        private Thread stdoutThread;
        private Thread stderrThread;

        InteractiveSession(String sessionId, Process process, File workDir) {
            this.sessionId = sessionId;
            this.process = process;
            this.workDir = workDir;
        }

        void appendStdout(String chunk) {
            synchronized (stdout) {
                stdout.append(chunk);
            }
        }

        void appendStderr(String chunk) {
            synchronized (stderr) {
                stderr.append(chunk);
            }
        }

        void appendUserInput(String line) {
            synchronized (userInputs) {
                if (!userInputs.isEmpty()) {
                    userInputs.append('\n');
                }
                userInputs.append(line);
            }
        }

        String getStdout() {
            synchronized (stdout) {
                return stdout.toString();
            }
        }

        String getStderr() {
            synchronized (stderr) {
                return stderr.toString();
            }
        }

        String getCombinedOutput() {
            String out = getStdout();
            String err = getStderr();
            if (!err.isBlank() && !out.isBlank()) {
                return out + (out.endsWith("\n") ? "" : "\n") + err;
            }
            return !out.isBlank() ? out : err;
        }

        int getTotalOutputSize() {
            synchronized (stdout) {
                synchronized (stderr) {
                    return stdout.length() + stderr.length();
                }
            }
        }

        void waitForReaders(long timeoutMs) {
            try {
                if (stdoutThread != null) {
                    stdoutThread.join(timeoutMs);
                }
                if (stderrThread != null) {
                    stderrThread.join(timeoutMs);
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }

        double elapsedMs() {
            return System.currentTimeMillis() - startedAt;
        }

        void destroy() {
            if (process.isAlive()) {
                process.destroyForcibly();
            }
            waitForReaders(300);
            CodeExecutionCommands.deleteDirectory(workDir);
        }
    }

    private record ProcessResult(int exitCode, String stdout, String stderr) {}
}
