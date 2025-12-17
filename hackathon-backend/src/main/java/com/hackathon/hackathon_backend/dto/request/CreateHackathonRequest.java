package com.hackathon.hackathon_backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class CreateHackathonRequest {
    
    @NotBlank(message = "Hackathon title is required")
    private String title;
    
    private String description;
    
    private LocalDateTime startDate;
    
    private LocalDateTime endDate;
    
    private LocalDateTime registrationDeadline;
}