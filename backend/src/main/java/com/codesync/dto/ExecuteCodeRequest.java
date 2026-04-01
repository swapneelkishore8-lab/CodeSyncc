package com.codesync.dto;

import lombok.Data;

@Data
public class ExecuteCodeRequest {
    private String code;
    private String language;
    private String stdin = "";
}

