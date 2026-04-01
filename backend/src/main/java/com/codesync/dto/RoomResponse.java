package com.codesync.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RoomResponse {
    private UUID id;
    private String roomCode;
    private String name;
    private String language;
    private Boolean isPublic;
    private Integer maxParticipants;
    private String currentCode;
    private Integer participantCount;
    private UserResponse owner;
    private LocalDateTime createdAt;
    private LocalDateTime lastActive;
}

