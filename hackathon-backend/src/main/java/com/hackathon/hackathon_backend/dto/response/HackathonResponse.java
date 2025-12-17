package com.hackathon.hackathon_backend.dto.response;

import com.hackathon.hackathon_backend.entity.Hackathon;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class HackathonResponse {
    private Long id;
    private String title;
    private String description;
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private LocalDateTime registrationDeadline;
    private Hackathon.Status status;
}