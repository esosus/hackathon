package com.hackathon.hackathon_backend.controller;

import com.hackathon.hackathon_backend.dto.request.CreateSubmissionRequest;
import com.hackathon.hackathon_backend.dto.response.SubmissionResponse;
import com.hackathon.hackathon_backend.security.UserPrincipal;
import com.hackathon.hackathon_backend.service.SubmissionService;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/submissions")
@CrossOrigin(origins = "*")
@AllArgsConstructor
public class SubmissionController {

    private final SubmissionService submissionService;

    @PostMapping
    public ResponseEntity<SubmissionResponse> createSubmission(
            @Valid @RequestBody CreateSubmissionRequest request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        SubmissionResponse submission = submissionService.createSubmission(request, userPrincipal.getId());
        return ResponseEntity.ok(submission);
    }

    @GetMapping("/task/{taskId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<SubmissionResponse>> getSubmissionsByTaskId(@PathVariable Long taskId) {
        List<SubmissionResponse> submissions = submissionService.getSubmissionsByTaskId(taskId);
        return ResponseEntity.ok(submissions);
    }

    @GetMapping("/team/{teamId}/task/{taskId}")
    public ResponseEntity<List<SubmissionResponse>> getSubmissionsByTeamIdAndTaskId(
            @PathVariable Long teamId,
            @PathVariable Long taskId) {
        List<SubmissionResponse> submissions = submissionService.getSubmissionsByTeamIdAndTaskId(teamId, taskId);
        return ResponseEntity.ok(submissions);
    }
    
    @GetMapping("/my-team/task/{taskId}")
    public ResponseEntity<List<SubmissionResponse>> getMyTeamSubmissions(
            @PathVariable Long taskId,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        List<SubmissionResponse> submissions = submissionService.getMyTeamSubmissions(taskId, userPrincipal.getId());
        return ResponseEntity.ok(submissions);
    }
    
    @PutMapping("/{submissionId}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SubmissionResponse> approveSubmission(
            @PathVariable Long submissionId,
            @RequestParam Integer score) {
        SubmissionResponse submission = submissionService.approveSubmission(submissionId, score);
        return ResponseEntity.ok(submission);
    }
}