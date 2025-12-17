package com.hackathon.hackathon_backend.dto.response;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class TaskResponse {
    private Long id;
    private String title;
    private String description;
    private Integer maxScore;
    private Long hackathonId;
    private HackathonResponse hackathon;
    private LocalDateTime createdAt;
}