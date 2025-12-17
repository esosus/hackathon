package com.hackathon.hackathon_backend.dto.response;

import com.hackathon.hackathon_backend.entity.Submission;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class SubmissionResponse {
    private Long id;
    private Long taskId;
    private Long teamId;
    private Submission.CodeLanguage codeLanguage;
    private String code;
    private Submission.Status status;
    private Integer score;
    private LocalDateTime submittedAt;
    private LocalDateTime checkedAt;
}