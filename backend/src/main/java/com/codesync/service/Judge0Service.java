package com.codesync.service;

import com.codesync.dto.ExecuteCodeRequest;
import com.codesync.dto.ExecuteCodeResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.io.*;
import java.nio.file.Files;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
@Slf4j
public class Judge0Service {

    public ExecuteCodeResponse executeCode(ExecuteCodeRequest request) {
        String lang = request.getLanguage();
        String code = request.getCode();
        String stdin = request.getStdin() == null ? "" : request.getStdin();

        File tempDir = null;
        try {
            tempDir = Files.createTempDirectory("code_exec_").toFile();
            File sourceFile;
            String[] compileCmd = null;
            String[] runCmd;

            if ("javascript".equals(lang) || "nodejs".equals(lang)) {
                sourceFile = new File(tempDir, "main.js");
                Files.writeString(sourceFile.toPath(), code);
                runCmd = new String[]{"node", sourceFile.getAbsolutePath()};
            } else if ("python".equals(lang)) {
                sourceFile = new File(tempDir, "main.py");
                Files.writeString(sourceFile.toPath(), code);
                runCmd = new String[]{"python3", sourceFile.getAbsolutePath()};
            } else if ("java".equals(lang)) {
                sourceFile = new File(tempDir, "Main.java");
                Files.writeString(sourceFile.toPath(), code);
                compileCmd = new String[]{"javac", sourceFile.getAbsolutePath()};
                runCmd = new String[]{"java", "-cp", tempDir.getAbsolutePath(), "Main"};
            } else if ("cpp".equals(lang) || "c++".equals(lang)) {
                sourceFile = new File(tempDir, "main.cpp");
                Files.writeString(sourceFile.toPath(), code);
                File execFile = new File(tempDir, "a.out");
                compileCmd = new String[]{"g++", sourceFile.getAbsolutePath(), "-o", execFile.getAbsolutePath()};
                runCmd = new String[]{execFile.getAbsolutePath()};
            } else {
                return ExecuteCodeResponse.builder()
                        .status("Error")
                        .stderr("Unsupported language: " + lang)
                        .output("Unsupported language: " + lang)
                        .build();
            }

            // Compile if needed
            if (compileCmd != null) {
                ExecutionResult compileRes = runProcess(compileCmd, "", tempDir);
                if (compileRes.exitCode != 0) {
                    return ExecuteCodeResponse.builder()
                            .status("Compilation Error")
                            .stderr(compileRes.stderr)
                            .stdout(compileRes.stdout)
                            .output(compileRes.stderr)
                            .build();
                }
            }

            // Run
            long startTime = System.currentTimeMillis();
            ExecutionResult runRes = runProcess(runCmd, stdin, tempDir);
            long timeTaken = System.currentTimeMillis() - startTime;

            boolean isSuccess = runRes.exitCode == 0;
            return ExecuteCodeResponse.builder()
                    .status(isSuccess ? "Accepted" : "Runtime Error")
                    .stderr(runRes.stderr)
                    .stdout(runRes.stdout)
                    .output(isSuccess ? runRes.stdout : runRes.stderr)
                    .time((double) timeTaken)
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
                deleteDirectory(tempDir);
            }
        }
    }

    private ExecutionResult runProcess(String[] cmd, String stdin, File workDir) throws Exception {
        ProcessBuilder pb = new ProcessBuilder(cmd);
        pb.directory(workDir);
        Process process = pb.start();

        if (stdin != null && !stdin.isEmpty()) {
            try (OutputStream os = process.getOutputStream()) {
                os.write(stdin.getBytes());
                os.flush();
            }
        }

        boolean finished = process.waitFor(10, TimeUnit.SECONDS);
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
        return result.toString();
    }

    private void deleteDirectory(File dir) {
        File[] files = dir.listFiles();
        if (files != null) {
            for (File file : files) {
                if (file.isDirectory()) deleteDirectory(file);
                else file.delete();
            }
        }
        dir.delete();
    }

    private static class ExecutionResult {
        int exitCode;
        String stdout;
        String stderr;
    }
}

