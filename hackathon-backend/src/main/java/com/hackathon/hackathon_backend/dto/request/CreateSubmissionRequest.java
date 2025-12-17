package com.hackathon.hackathon_backend.dto.request;

import com.hackathon.hackathon_backend.entity.Submission;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreateSubmissionRequest {
    
    @NotNull(message = "Task ID is required")
    private Long taskId;
    
    private Submission.CodeLanguage codeLanguage;
    
    @NotBlank(message = "Code is required")
    private String code;
}