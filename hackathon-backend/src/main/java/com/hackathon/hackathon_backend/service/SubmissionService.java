package com.hackathon.hackathon_backend.service;

import com.hackathon.hackathon_backend.entity.Submission;
import com.hackathon.hackathon_backend.entity.Task;
import com.hackathon.hackathon_backend.entity.Team;
import com.hackathon.hackathon_backend.repository.SubmissionRepository;
import com.hackathon.hackathon_backend.repository.TaskRepository;
import com.hackathon.hackathon_backend.repository.TeamRepository;
import com.hackathon.hackathon_backend.dto.request.CreateSubmissionRequest;
import com.hackathon.hackathon_backend.dto.response.SubmissionResponse;
import com.hackathon.hackathon_backend.mapper.SubmissionMapper;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
@AllArgsConstructor
public class SubmissionService {

    private final SubmissionRepository submissionRepository;
    private final TaskRepository taskRepository;
    private final TeamRepository teamRepository;
    private final SubmissionMapper submissionMapper;

    public SubmissionResponse createSubmission(CreateSubmissionRequest request, Long userId) {
        // Проверяем существование задачи
        Task task = taskRepository.findById(request.getTaskId())
                .orElseThrow(() -> new RuntimeException("Task not found with id: " + request.getTaskId()));
        
        // Находим команду пользователя, участвующую в хакатоне этой задачи
        Team team = teamRepository.findByMemberIdAndHackathonId(userId, task.getHackathon().getId())
                .orElseThrow(() -> new RuntimeException("You are not a member of any team participating in this hackathon"));
        
        // Создаем решение
        Submission submission = Submission.builder()
                .task(task)
                .team(team)
                .codeLanguage(request.getCodeLanguage())
                .code(request.getCode())
                .status(Submission.Status.SUBMITTED)
                .submittedAt(LocalDateTime.now())
                .build();
        
        Submission savedSubmission = submissionRepository.save(submission);
        return submissionMapper.toResponse(savedSubmission);
    }
    
    public List<SubmissionResponse> getSubmissionsByTaskId(Long taskId) {
        List<Submission> submissions = submissionRepository.findByTaskId(taskId);
        return submissionMapper.toResponseList(submissions);
    }
    
    public List<SubmissionResponse> getSubmissionsByTeamIdAndTaskId(Long teamId, Long taskId) {
        List<Submission> submissions = submissionRepository.findByTeamIdAndTaskId(teamId, taskId);
        return submissionMapper.toResponseList(submissions);
    }
    
    public List<SubmissionResponse> getMyTeamSubmissions(Long taskId, Long userId) {
        // Находим команду пользователя для этого задания
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found with id: " + taskId));
        
        Team team = teamRepository.findByMemberIdAndHackathonId(userId, task.getHackathon().getId())
                .orElseThrow(() -> new RuntimeException("You are not a member of any team participating in this hackathon"));
        
        List<Submission> submissions = submissionRepository.findByTeamIdAndTaskId(team.getId(), taskId);
        return submissionMapper.toResponseList(submissions);
    }
    
    public SubmissionResponse approveSubmission(Long submissionId, Integer score) {
        Submission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new RuntimeException("Submission not found with id: " + submissionId));
        
        // Проверяем, что оценка не превышает максимальную
        Task task = submission.getTask();
        if (task.getMaxScore() != null && score != null && score > task.getMaxScore()) {
            throw new RuntimeException("Score cannot exceed max score of " + task.getMaxScore());
        }
        
        submission.setStatus(Submission.Status.CHECKED);
        submission.setScore(score);
        submission.setCheckedAt(LocalDateTime.now());
        
        Submission savedSubmission = submissionRepository.save(submission);
        return submissionMapper.toResponse(savedSubmission);
    }
}