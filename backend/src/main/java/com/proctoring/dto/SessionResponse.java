package com.proctoring.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SessionResponse {

    private Long id;
    private String sessionId;
    private String userId;
    private String userName;
    private String examName;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private String duration;
    private String status;
    private Integer warningCount;
    private String recordingPath;
}
