package com.codesync.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExecuteCodeResponse {
    private String output;
    private String stderr;
    private String stdout;
    private String status;
    private Double time;
    private Integer memory;
}

