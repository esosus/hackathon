package com.hackathon.hackathon_backend.service;

import com.hackathon.hackathon_backend.entity.Hackathon;
import com.hackathon.hackathon_backend.entity.Team;
import com.hackathon.hackathon_backend.entity.Submission;
import com.hackathon.hackathon_backend.entity.User;
import com.hackathon.hackathon_backend.repository.HackathonRepository;
import com.hackathon.hackathon_backend.repository.TeamRepository;
import com.hackathon.hackathon_backend.repository.SubmissionRepository;
import com.hackathon.hackathon_backend.repository.UserRepository;
import com.hackathon.hackathon_backend.dto.request.CreateHackathonRequest;
import com.hackathon.hackathon_backend.dto.response.HackathonResponse;
import com.hackathon.hackathon_backend.dto.response.LeaderboardEntry;
import com.hackathon.hackathon_backend.mapper.HackathonMapper;
import lombok.AllArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@AllArgsConstructor
public class HackathonService {

    private final HackathonRepository hackathonRepository;
    private final UserRepository userRepository;
    private final TeamRepository teamRepository;
    private final SubmissionRepository submissionRepository;
    private final HackathonMapper hackathonMapper;

    public HackathonResponse createHackathon(CreateHackathonRequest request, Long organizerId) {
        // Проверяем существование организатора
        User organizer = userRepository.findById(organizerId)
                .orElseThrow(() -> new RuntimeException("Organizer not found with id: " + organizerId));
        
        // Валидация дат
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime regDeadline = request.getRegistrationDeadline();
        LocalDateTime startDate = request.getStartDate();
        LocalDateTime endDate = request.getEndDate();
        
        if (regDeadline.isBefore(now)) {
            throw new RuntimeException("Registration deadline must be in the future");
        }
        
        if (startDate.isBefore(now)) {
            throw new RuntimeException("Start date must be in the future");
        }
        
        if (endDate.isBefore(now)) {
            throw new RuntimeException("End date must be in the future");
        }
        
        if (!regDeadline.isBefore(startDate)) {
            throw new RuntimeException("Registration deadline must be before start date");
        }
        
        if (!startDate.isBefore(endDate)) {
            throw new RuntimeException("Start date must be before end date");
        }
        
        // Создаем хакатон
        Hackathon hackathon = Hackathon.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .startDate(startDate)
                .endDate(endDate)
                .registrationDeadline(regDeadline)
                .status(Hackathon.Status.DRAFT)
                .organizer(organizer)
                .build();
        
        Hackathon savedHackathon = hackathonRepository.save(hackathon);
        return hackathonMapper.toResponse(savedHackathon);
    }
    
    public Page<HackathonResponse> getAllHackathons(Pageable pageable) {
        Page<Hackathon> hackathons = hackathonRepository.findAll(pageable);
        return hackathonMapper.toResponsePage(hackathons);
    }
    
    public HackathonResponse getHackathonById(Long hackathonId) {
        Hackathon hackathon = hackathonRepository.findById(hackathonId)
                .orElseThrow(() -> new RuntimeException("Hackathon not found with id: " + hackathonId));
        return hackathonMapper.toResponse(hackathon);
    }
    
    public HackathonResponse updateStatus(Long hackathonId, Hackathon.Status newStatus) {
        Hackathon hackathon = hackathonRepository.findById(hackathonId)
                .orElseThrow(() -> new RuntimeException("Hackathon not found with id: " + hackathonId));
        
        hackathon.setStatus(newStatus);
        Hackathon savedHackathon = hackathonRepository.save(hackathon);
        return hackathonMapper.toResponse(savedHackathon);
    }
    
    public void updateHackathonStatuses() {
        LocalDateTime now = LocalDateTime.now();
        List<Hackathon> hackathons = hackathonRepository.findAll();
        
        for (Hackathon hackathon : hackathons) {
            boolean updated = false;
            
            // PUBLISHED -> IN_PROGRESS если хакатон начался
            if (hackathon.getStatus() == Hackathon.Status.PUBLISHED &&
                hackathon.getStartDate().isBefore(now)) {
                hackathon.setStatus(Hackathon.Status.IN_PROGRESS);
                updated = true;
            }
            
            // IN_PROGRESS -> FINISHED если хакатон закончился
            if (hackathon.getStatus() == Hackathon.Status.IN_PROGRESS &&
                hackathon.getEndDate().isBefore(now)) {
                hackathon.setStatus(Hackathon.Status.FINISHED);
                updated = true;
            }
            
            if (updated) {
                hackathonRepository.save(hackathon);
            }
        }
    }
    
    public List<LeaderboardEntry> getLeaderboard(Long hackathonId) {
        // Получаем все команды, зарегистрированные на хакатон
        List<Team> teams = teamRepository.findByHackathonsId(hackathonId);
        
        return teams.stream()
                .map(team -> {
                    // Получаем все проверенные решения команды для этого хакатона
                    List<Submission> checkedSubmissions = submissionRepository.findByTeamId(team.getId())
                            .stream()
                            .filter(s -> s.getStatus() == Submission.Status.CHECKED)
                            .filter(s -> s.getTask().getHackathon().getId().equals(hackathonId))
                            .collect(Collectors.toList());
                    
                    // Группируем решения по заданиям и берем максимальный балл для каждого задания
                    Map<Long, Integer> maxScoresByTask = checkedSubmissions.stream()
                            .collect(Collectors.groupingBy(
                                    s -> s.getTask().getId(),
                                    Collectors.mapping(
                                            s -> s.getScore() != null ? s.getScore() : 0,
                                            Collectors.maxBy(Integer::compareTo)
                                    )
                            ))
                            .entrySet().stream()
                            .collect(Collectors.toMap(
                                    Map.Entry::getKey,
                                    e -> e.getValue().orElse(0)
                            ));
                    
                    // Подсчитываем общий балл как сумму максимальных баллов по каждому заданию
                    int totalScore = maxScoresByTask.values().stream()
                            .mapToInt(Integer::intValue)
                            .sum();
                    
                    // Подсчитываем количество решенных задач
                    int solvedTasks = maxScoresByTask.size();
                    
                    return LeaderboardEntry.builder()
                            .teamId(team.getId())
                            .teamName(team.getName())
                            .totalScore(totalScore)
                            .solvedTasks(solvedTasks)
                            .build();
                })
                .sorted((e1, e2) -> {
                    // Сортируем по баллам (убывание), затем по количеству решенных задач
                    int scoreCompare = e2.getTotalScore().compareTo(e1.getTotalScore());
                    if (scoreCompare != 0) return scoreCompare;
                    return e2.getSolvedTasks().compareTo(e1.getSolvedTasks());
                })
                .collect(Collectors.toList());
    }
}