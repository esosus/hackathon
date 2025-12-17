package com.hackathon.hackathon_backend.controller;

import com.hackathon.hackathon_backend.dto.request.CreateHackathonRequest;
import com.hackathon.hackathon_backend.dto.response.HackathonResponse;
import com.hackathon.hackathon_backend.dto.response.LeaderboardEntry;
import com.hackathon.hackathon_backend.entity.Hackathon;
import com.hackathon.hackathon_backend.security.UserPrincipal;
import com.hackathon.hackathon_backend.service.HackathonService;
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
@RequestMapping("/api/hackathons")
@AllArgsConstructor
public class HackathonController {

    private final HackathonService hackathonService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<HackathonResponse> createHackathon(
            @Valid @RequestBody CreateHackathonRequest request,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        
        HackathonResponse hackathon = hackathonService.createHackathon(request, currentUser.getId());
        return ResponseEntity.ok(hackathon);
    }

    @GetMapping
    public ResponseEntity<Page<HackathonResponse>> getAllHackathons(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "25") int size) {
        
        Pageable pageable = PageRequest.of(page, size);
        Page<HackathonResponse> hackathons = hackathonService.getAllHackathons(pageable);
        
        return ResponseEntity.ok(hackathons);
    }

    @GetMapping("/{hackathonId}")
    public ResponseEntity<HackathonResponse> getHackathonById(@PathVariable Long hackathonId) {
        HackathonResponse hackathon = hackathonService.getHackathonById(hackathonId);
        return ResponseEntity.ok(hackathon);
    }
    
    @PutMapping("/{hackathonId}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateHackathonStatus(
            @PathVariable Long hackathonId,
            @RequestParam String status) {
        try {
            Hackathon.Status newStatus = Hackathon.Status.valueOf(status.toUpperCase());
            HackathonResponse hackathon = hackathonService.updateStatus(hackathonId, newStatus);
            return ResponseEntity.ok(hackathon);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body("Invalid status: " + status);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    @GetMapping("/{hackathonId}/leaderboard")
    public ResponseEntity<List<LeaderboardEntry>> getLeaderboard(@PathVariable Long hackathonId) {
        List<LeaderboardEntry> leaderboard = hackathonService.getLeaderboard(hackathonId);
        return ResponseEntity.ok(leaderboard);
    }
}