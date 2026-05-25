package com.codesync.service;

import com.codesync.util.LanguageDefaults;

import java.io.File;
import java.nio.file.Files;

record ExecutionCommands(String[] compileCmd, String[] runCmd, File workDir, File sourceFile) {}

class CodeExecutionCommands {

    private CodeExecutionCommands() {
    }

    static ExecutionCommands prepare(String lang, String code) throws Exception {
        String language = LanguageDefaults.normalize(lang);
        File tempDir = Files.createTempDirectory("code_exec_").toFile();
        File sourceFile;
        String[] compileCmd = null;
        String[] runCmd;

        switch (language) {
            case "javascript" -> {
                sourceFile = new File(tempDir, "main.js");
                Files.writeString(sourceFile.toPath(), code);
                runCmd = new String[]{"node", sourceFile.getAbsolutePath()};
            }
            case "python" -> {
                sourceFile = new File(tempDir, "main.py");
                Files.writeString(sourceFile.toPath(), code);
                runCmd = new String[]{"python3", sourceFile.getAbsolutePath()};
            }
            case "java" -> {
                sourceFile = new File(tempDir, "Main.java");
                Files.writeString(sourceFile.toPath(), code);
                compileCmd = new String[]{"javac", sourceFile.getAbsolutePath()};
                runCmd = new String[]{"java", "-cp", tempDir.getAbsolutePath(), "Main"};
            }
            case "cpp" -> {
                sourceFile = new File(tempDir, "main.cpp");
                Files.writeString(sourceFile.toPath(), code);
                File execFile = new File(tempDir, "a.out");
                compileCmd = new String[]{"g++", sourceFile.getAbsolutePath(), "-o", execFile.getAbsolutePath()};
                runCmd = new String[]{execFile.getAbsolutePath()};
            }
            case "typescript" -> {
                sourceFile = new File(tempDir, "main.ts");
                Files.writeString(sourceFile.toPath(), code);
                runCmd = new String[]{"ts-node", sourceFile.getAbsolutePath()};
            }
            case "go" -> {
                sourceFile = new File(tempDir, "main.go");
                Files.writeString(sourceFile.toPath(), code);
                runCmd = new String[]{"go", "run", sourceFile.getAbsolutePath()};
            }
            default -> throw new IllegalArgumentException("Unsupported language: " + language);
        }

        return new ExecutionCommands(compileCmd, runCmd, tempDir, sourceFile);
    }

    static void deleteDirectory(File dir) {
        File[] files = dir.listFiles();
        if (files != null) {
            for (File file : files) {
                if (file.isDirectory()) {
                    deleteDirectory(file);
                } else {
                    file.delete();
                }
            }
        }
        dir.delete();
    }
}
