package com.codesync.controller;

import com.codesync.dto.ExecuteCodeRequest;
import com.codesync.dto.ExecuteCodeResponse;
import com.codesync.service.Judge0Service;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/execute")
@RequiredArgsConstructor
public class ExecuteController {

    private final Judge0Service judge0Service;

    @PostMapping
    public ResponseEntity<ExecuteCodeResponse> executeCode(@RequestBody ExecuteCodeRequest request) {
        return ResponseEntity.ok(judge0Service.executeCode(request));
    }
}

