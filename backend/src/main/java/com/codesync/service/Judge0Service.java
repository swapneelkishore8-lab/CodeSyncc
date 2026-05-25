package com.codesync.service;

import com.codesync.dto.ExecuteCodeRequest;
import com.codesync.dto.ExecuteCodeResponse;
import com.codesync.util.LanguageDefaults;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
@Slf4j
public class Judge0Service {

    private static final long PROCESS_TIMEOUT_SECONDS = 30;

    public ExecuteCodeResponse executeCode(ExecuteCodeRequest request) {
        String lang = LanguageDefaults.normalize(request.getLanguage());
        String code = request.getCode();
        String stdin = request.getStdin() == null ? "" : request.getStdin();

        File tempDir = null;
        try {
            ExecutionCommands commands = CodeExecutionCommands.prepare(lang, code);
            tempDir = commands.workDir();

            if (commands.compileCmd() != null) {
                ExecutionResult compileRes = runProcess(commands.compileCmd(), "", tempDir);
                if (compileRes.exitCode != 0) {
                    return ExecuteCodeResponse.builder()
                            .status("Compilation Error")
                            .stderr(compileRes.stderr)
                            .stdout(compileRes.stdout)
                            .output(compileRes.stderr)
                            .build();
                }
            }

            long startTime = System.currentTimeMillis();
            ExecutionResult runRes = runProcess(commands.runCmd(), stdin, tempDir);
            long timeTaken = System.currentTimeMillis() - startTime;

            boolean isSuccess = runRes.exitCode == 0;
            return ExecuteCodeResponse.builder()
                    .status(isSuccess ? "Accepted" : "Runtime Error")
                    .stderr(runRes.stderr)
                    .stdout(runRes.stdout)
                    .output(isSuccess ? runRes.stdout : runRes.stderr)
                    .time((double) timeTaken)
                    .build();

        } catch (IllegalArgumentException e) {
            return ExecuteCodeResponse.builder()
                    .status("Error")
                    .stderr(e.getMessage())
                    .output(e.getMessage())
                    .build();
        } catch (Exception e) {
            log.error("Execution error", e);
            return ExecuteCodeResponse.builder()
                    .status("Error")
                    .stderr(e.getMessage())
                    .output(e.getMessage())
                    .build();
        } finally {
            if (tempDir != null) {
                CodeExecutionCommands.deleteDirectory(tempDir);
            }
        }
    }

    private ExecutionResult runProcess(String[] cmd, String stdin, File workDir) throws Exception {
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
            ExecutionResult res = new ExecutionResult();
            res.exitCode = 124;
            res.stderr = "Time Limit Exceeded";
            res.stdout = "";
            return res;
        }

        ExecutionResult res = new ExecutionResult();
        res.exitCode = process.exitValue();
        res.stdout = readStream(process.getInputStream());
        res.stderr = readStream(process.getErrorStream());
        return res;
    }

    private String readStream(InputStream is) throws IOException {
        ByteArrayOutputStream result = new ByteArrayOutputStream();
        byte[] buffer = new byte[1024];
        int length;
        while ((length = is.read(buffer)) != -1) {
            result.write(buffer, 0, length);
        }
        return result.toString(StandardCharsets.UTF_8);
    }

    private static class ExecutionResult {
        int exitCode;
        String stdout;
        String stderr;
    }
}
