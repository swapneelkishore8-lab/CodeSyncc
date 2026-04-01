package com.codesync.controller;

import com.codesync.dto.AiAskRequest;
import com.codesync.dto.AiAskResponse;
import com.codesync.service.AiService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiController {

    private final AiService aiService;

    @PostMapping("/ask")
    public ResponseEntity<AiAskResponse> askAi(@RequestBody AiAskRequest request) {
        String answer = aiService.askAi(request.getCode(), request.getLanguage(), request.getPrompt());
        return ResponseEntity.ok(AiAskResponse.builder().answer(answer).build());
    }
}
