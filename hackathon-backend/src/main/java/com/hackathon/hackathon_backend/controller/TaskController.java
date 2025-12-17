package com.hackathon.hackathon_backend.controller;

import com.hackathon.hackathon_backend.dto.request.CreateTaskRequest;
import com.hackathon.hackathon_backend.dto.response.TaskResponse;
import com.hackathon.hackathon_backend.security.UserPrincipal;
import com.hackathon.hackathon_backend.service.TaskService;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/tasks")
@CrossOrigin(origins = "*")
@AllArgsConstructor
public class TaskController {

    private final TaskService taskService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<TaskResponse> createTask(@Valid @RequestBody CreateTaskRequest request) {
        TaskResponse task = taskService.createTask(request);
        return ResponseEntity.ok(task);
    }

    @GetMapping("/hackathon/{hackathonId}")
    public ResponseEntity<List<TaskResponse>> getTasksByHackathonId(@PathVariable Long hackathonId) {
        List<TaskResponse> tasks = taskService.getTasksByHackathonId(hackathonId);
        return ResponseEntity.ok(tasks);
    }
    
    @GetMapping("/{taskId}")
    public ResponseEntity<?> getTaskById(
            @PathVariable Long taskId,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        try {
            log.info("Getting task {} for user {}", taskId, currentUser.getUsername());
            log.info("User authorities: {}", currentUser.getAuthorities());
            
            boolean isAdmin = currentUser.getAuthorities() != null &&
                    currentUser.getAuthorities().stream()
                    .anyMatch(auth -> {
                        log.info("Checking authority: {}", auth.getAuthority());
                        return auth.getAuthority().equals("ROLE_ADMIN");
                    });
            
            log.info("Is admin: {}", isAdmin);
            
            TaskResponse task = taskService.getTaskById(taskId, currentUser.getId(), isAdmin);
            return ResponseEntity.ok(task);
        } catch (RuntimeException e) {
            log.error("Error getting task: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}