package com.codesync.controller;

import com.codesync.dto.ExecuteCodeRequest;
import com.codesync.dto.ExecuteCodeResponse;
import com.codesync.dto.InteractiveExecuteResponse;
import com.codesync.dto.InteractiveInputRequest;
import com.codesync.service.InteractiveExecutionService;
import com.codesync.service.Judge0Service;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/execute")
@RequiredArgsConstructor
public class ExecuteController {

    private final Judge0Service judge0Service;
    private final InteractiveExecutionService interactiveExecutionService;

    @PostMapping
    public ResponseEntity<ExecuteCodeResponse> executeCode(@RequestBody ExecuteCodeRequest request) {
        return ResponseEntity.ok(judge0Service.executeCode(request));
    }

    @PostMapping("/interactive/start")
    public ResponseEntity<InteractiveExecuteResponse> startInteractive(@RequestBody ExecuteCodeRequest request) {
        return ResponseEntity.ok(
                interactiveExecutionService.start(request.getCode(), request.getLanguage())
        );
    }

    @PostMapping("/interactive/{sessionId}/input")
    public ResponseEntity<InteractiveExecuteResponse> submitInteractiveInput(
            @PathVariable String sessionId,
            @RequestBody InteractiveInputRequest request
    ) {
        return ResponseEntity.ok(interactiveExecutionService.submitInput(sessionId, request));
    }

    @DeleteMapping("/interactive/{sessionId}")
    public ResponseEntity<Void> stopInteractive(@PathVariable String sessionId) {
        interactiveExecutionService.destroySession(sessionId);
        return ResponseEntity.noContent().build();
    }
}

