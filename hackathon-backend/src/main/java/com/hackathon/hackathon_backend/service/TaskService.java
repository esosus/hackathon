package com.hackathon.hackathon_backend.service;

import com.hackathon.hackathon_backend.entity.Task;
import com.hackathon.hackathon_backend.entity.Hackathon;
import com.hackathon.hackathon_backend.entity.User;
import com.hackathon.hackathon_backend.repository.TaskRepository;
import com.hackathon.hackathon_backend.repository.HackathonRepository;
import com.hackathon.hackathon_backend.repository.TeamRepository;
import com.hackathon.hackathon_backend.repository.UserRepository;
import com.hackathon.hackathon_backend.dto.request.CreateTaskRequest;
import com.hackathon.hackathon_backend.dto.response.TaskResponse;
import com.hackathon.hackathon_backend.mapper.TaskMapper;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
@AllArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;
    private final HackathonRepository hackathonRepository;
    private final TeamRepository teamRepository;
    private final UserRepository userRepository;
    private final TaskMapper taskMapper;

    public TaskResponse createTask(CreateTaskRequest request) {
        // Проверяем существование хакатона
        Hackathon hackathon = hackathonRepository.findById(request.getHackathonId())
                .orElseThrow(() -> new RuntimeException("Hackathon not found with id: " + request.getHackathonId()));
        
        // Проверяем, что хакатон в статусе DRAFT
        if (hackathon.getStatus() != Hackathon.Status.DRAFT) {
            throw new RuntimeException("Tasks can only be added to hackathons in DRAFT status");
        }
        
        // Создаем задачу
        Task task = Task.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .maxScore(request.getMaxScore())
                .hackathon(hackathon)
                .createdAt(LocalDateTime.now())
                .build();
        
        Task savedTask = taskRepository.save(task);
        return taskMapper.toResponse(savedTask);
    }
    
    public List<TaskResponse> getTasksByHackathonId(Long hackathonId) {
        List<Task> tasks = taskRepository.findByHackathonId(hackathonId);
        return taskMapper.toResponseList(tasks);
    }
    
    public TaskResponse getTaskById(Long taskId, Long userId, boolean isAdmin) {
        // Получаем задачу
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found with id: " + taskId));
        
        Hackathon hackathon = task.getHackathon();
        
        // Админы имеют доступ всегда
        if (isAdmin) {
            return taskMapper.toResponse(task);
        }
        
        // Для участников проверяем:
        // 1. Хакатон должен быть в статусе IN_PROGRESS
        if (hackathon.getStatus() != Hackathon.Status.IN_PROGRESS) {
            throw new RuntimeException("Task is only accessible when hackathon is in progress");
        }
        
        // 2. Пользователь должен быть участником команды, зарегистрированной на этот хакатон
        boolean hasAccess = teamRepository.existsByMemberIdAndHackathonId(userId, hackathon.getId());
        if (!hasAccess) {
            throw new RuntimeException("Access denied. You must be a member of a team registered for this hackathon");
        }
        
        return taskMapper.toResponse(task);
    }
}