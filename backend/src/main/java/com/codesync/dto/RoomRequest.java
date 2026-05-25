package com.codesync.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RoomRequest {
    @NotBlank(message = "Room name is required")
    @Size(min = 1, max = 100, message = "Room name must be between 1 and 100 characters")
    private String name;

    @NotBlank(message = "Language is required")
    private String language;

    private Boolean isPublic = true;

    private Integer maxParticipants = 10;
}

