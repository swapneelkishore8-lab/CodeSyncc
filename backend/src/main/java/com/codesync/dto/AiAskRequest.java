package com.codesync.dto;

import lombok.Data;

@Data
public class AiAskRequest {
    private String code;
    private String language;
    private String prompt;
}
