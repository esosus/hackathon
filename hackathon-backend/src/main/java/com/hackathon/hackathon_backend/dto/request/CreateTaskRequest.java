package com.hackathon.hackathon_backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Min;
import lombok.Data;

@Data
public class CreateTaskRequest {
    
    @NotBlank(message = "Task title is required")
    private String title;
    
    private String description;
    
    @Min(value = 1, message = "Max score must be at least 1")
    private Integer maxScore;
    
    @NotNull(message = "Hackathon ID is required")
    private Long hackathonId;
}