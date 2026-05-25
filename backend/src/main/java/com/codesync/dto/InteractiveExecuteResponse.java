package com.codesync.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InteractiveExecuteResponse {
    private String sessionId;
    private String output;
    private String stderr;
    private String stdout;
    private String status;
    private Double time;
    private boolean waitingForInput;
}
