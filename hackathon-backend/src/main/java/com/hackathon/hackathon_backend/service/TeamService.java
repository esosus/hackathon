package com.hackathon.hackathon_backend.service;

import com.hackathon.hackathon_backend.entity.Hackathon;
import com.hackathon.hackathon_backend.entity.Team;
import com.hackathon.hackathon_backend.entity.User;
import com.hackathon.hackathon_backend.repository.HackathonRepository;
import com.hackathon.hackathon_backend.repository.TeamRepository;
import com.hackathon.hackathon_backend.repository.UserRepository;
import com.hackathon.hackathon_backend.dto.response.TeamResponse;
import com.hackathon.hackathon_backend.mapper.TeamMapper;
import lombok.AllArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
@AllArgsConstructor
public class TeamService {

    private final TeamRepository teamRepository;
    private final UserRepository userRepository;
    private final HackathonRepository hackathonRepository;
    private final TeamMapper teamMapper;

    public TeamResponse createTeam(String teamName, String teamDescription, Long captainId) {
        // Проверяем существование капитана
        User captain = userRepository.findById(captainId)
                .orElseThrow(() -> new RuntimeException("Captain not found with id: " + captainId));
        
        // Проверяем, не является ли пользователь уже капитаном другой команды
        Optional<Team> existingTeam = teamRepository.findByCaptainId(captainId);
        if (existingTeam.isPresent()) {
            throw new RuntimeException("You are already a captain of team: " + existingTeam.get().getName());
        }
        
        // Создаем команду
        Team team = Team.builder()
                .name(teamName)
                .description(teamDescription)
                .captain(captain)
                .createdAt(LocalDateTime.now())
                .members(new HashSet<>(Set.of(captain)))
                .hackathons(new HashSet<>())
                .build();
        
        Team savedTeam = teamRepository.save(team);
        return teamMapper.toResponse(savedTeam);
    }
    
    public Page<TeamResponse> getAllTeams(Pageable pageable) {
        Page<Team> teams = teamRepository.findAll(pageable);
        return teamMapper.toResponsePage(teams);
    }
    
    public TeamResponse getTeamById(Long teamId) {
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new RuntimeException("Team not found with id: " + teamId));
        return teamMapper.toResponse(team);
    }
    
    public List<TeamResponse> getTeamsByHackathonId(Long hackathonId) {
        List<Team> teams = teamRepository.findByHackathonsId(hackathonId);
        return teamMapper.toResponseList(teams);
    }
    
    public TeamResponse addMemberToTeam(Long teamId, String username) {
        // Проверяем существование команды
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new RuntimeException("Team not found with id: " + teamId));
        
        // Проверяем существование участника по username
        User member = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found with username: " + username));
        
        // Проверяем, есть ли участник уже в команде
        if (team.getMembers().contains(member)) {
            throw new RuntimeException("Member is already in the team");
        }
        
        // Проверяем, не состоит ли пользователь уже в другой команде
        List<Team> userTeams = teamRepository.findByMemberId(member.getId());
        if (!userTeams.isEmpty()) {
            throw new RuntimeException("User is already a member of team: " + userTeams.get(0).getName());
        }
        
        // Добавляем участника в команду
        team.getMembers().add(member);
        Team savedTeam = teamRepository.save(team);
        return teamMapper.toResponse(savedTeam);
    }
    
    public TeamResponse removeMemberFromTeam(Long teamId, Long memberId, Long captainId) {
        // Проверяем существование команды
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new RuntimeException("Team not found with id: " + teamId));
        
        // Проверяем, является ли пользователь капитаном
        if (!team.getCaptain().getId().equals(captainId)) {
            throw new RuntimeException("Only team captain can remove members");
        }
        
        // Проверяем существование участника
        User member = userRepository.findById(memberId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + memberId));
        
        // Нельзя удалить капитана
        if (team.getCaptain().getId().equals(memberId)) {
            throw new RuntimeException("Cannot remove team captain from the team");
        }
        
        // Проверяем, есть ли участник в команде
        if (!team.getMembers().contains(member)) {
            throw new RuntimeException("User is not a member of this team");
        }
        
        // Удаляем участника из команды
        team.getMembers().remove(member);
        Team savedTeam = teamRepository.save(team);
        return teamMapper.toResponse(savedTeam);
    }
    
    public TeamResponse registerTeamForHackathon(Long teamId, Long hackathonId, Long userId) {
        // Проверяем существование команды
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new RuntimeException("Team not found with id: " + teamId));
        
        // Проверяем существование хакатона
        Hackathon hackathon = hackathonRepository.findById(hackathonId)
                .orElseThrow(() -> new RuntimeException("Hackathon not found with id: " + hackathonId));
        
        // Проверяем статус хакатона - должен быть PUBLISHED
        if (hackathon.getStatus() != Hackathon.Status.PUBLISHED) {
            throw new RuntimeException("Team registration is only available for published hackathons");
        }
        
        // Проверяем дедлайн регистрации
        if (hackathon.getRegistrationDeadline().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Registration deadline has passed");
        }
        
        // Проверяем, является ли пользователь капитаном команды
        if (!team.getCaptain().getId().equals(userId)) {
            throw new RuntimeException("Only team captain can register the team for hackathon");
        }
        
        // Проверяем, не зарегистрирована ли команда уже на этот хакатон
        if (teamRepository.existsByIdAndHackathonsId(teamId, hackathonId)) {
            throw new RuntimeException("Team is already registered for this hackathon");
        }
        
        // Проверяем, не участвует ли кто-то из членов команды в другой команде на этом хакатоне
        for (User member : team.getMembers()) {
            if (teamRepository.existsByMemberIdAndHackathonId(member.getId(), hackathonId)) {
                throw new RuntimeException("Team member " + member.getUsername() + " is already participating in this hackathon with another team");
            }
        }
        
        // Регистрируем команду на хакатон
        team.getHackathons().add(hackathon);
        Team savedTeam = teamRepository.save(team);
        return teamMapper.toResponse(savedTeam);
    }
}