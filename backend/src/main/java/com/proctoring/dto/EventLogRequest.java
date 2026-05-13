package com.proctoring.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EventLogRequest {

    @NotBlank(message = "Session ID is required")
    private String sessionId;

    @NotBlank(message = "User ID is required")
    private String userId;

    @NotBlank(message = "Event type is required")
    private String eventType;

    @NotBlank(message = "Event message is required")
    private String eventMessage;

    private String timestamp;
}
