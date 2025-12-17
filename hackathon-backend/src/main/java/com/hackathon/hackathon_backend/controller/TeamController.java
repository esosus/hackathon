package com.hackathon.hackathon_backend.controller;

import com.hackathon.hackathon_backend.dto.request.CreateTeamRequest;
import com.hackathon.hackathon_backend.dto.request.AddMemberRequest;
import com.hackathon.hackathon_backend.dto.response.TeamResponse;
import com.hackathon.hackathon_backend.security.UserPrincipal;
import com.hackathon.hackathon_backend.service.TeamService;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/teams")
@AllArgsConstructor
public class TeamController {

    private final TeamService teamService;

    @PostMapping
    public ResponseEntity<TeamResponse> createTeam(
            @Valid @RequestBody CreateTeamRequest createTeamRequest,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        
        TeamResponse team = teamService.createTeam(
                createTeamRequest.getName(),
                createTeamRequest.getDescription(),
                currentUser.getId()
        );
        
        return ResponseEntity.ok(team);
    }

    @GetMapping
    public ResponseEntity<Page<TeamResponse>> getAllTeams(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "25") int size) {
        
        Pageable pageable = PageRequest.of(page, size);
        Page<TeamResponse> teams = teamService.getAllTeams(pageable);
        
        return ResponseEntity.ok(teams);
    }

    @GetMapping("/{teamId}")
    public ResponseEntity<TeamResponse> getTeamById(@PathVariable Long teamId) {
        TeamResponse team = teamService.getTeamById(teamId);
        return ResponseEntity.ok(team);
    }
    
    @GetMapping("/hackathon/{hackathonId}")
    public ResponseEntity<List<TeamResponse>> getTeamsByHackathonId(@PathVariable Long hackathonId) {
        List<TeamResponse> teams = teamService.getTeamsByHackathonId(hackathonId);
        return ResponseEntity.ok(teams);
    }

    @PutMapping("/{teamId}/members")
    public ResponseEntity<?> addMemberToTeam(
            @PathVariable Long teamId,
            @Valid @RequestBody AddMemberRequest addMemberRequest) {
        try {
            TeamResponse team = teamService.addMemberToTeam(teamId, addMemberRequest.getUsername());
            return ResponseEntity.ok(team);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    @DeleteMapping("/{teamId}/members/{memberId}")
    public ResponseEntity<?> removeMemberFromTeam(
            @PathVariable Long teamId,
            @PathVariable Long memberId,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        try {
            TeamResponse team = teamService.removeMemberFromTeam(teamId, memberId, currentUser.getId());
            return ResponseEntity.ok(team);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    @PostMapping("/{teamId}/register/{hackathonId}")
    public ResponseEntity<?> registerTeamForHackathon(
            @PathVariable Long teamId,
            @PathVariable Long hackathonId,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        try {
            TeamResponse team = teamService.registerTeamForHackathon(teamId, hackathonId, currentUser.getId());
            return ResponseEntity.ok(team);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}