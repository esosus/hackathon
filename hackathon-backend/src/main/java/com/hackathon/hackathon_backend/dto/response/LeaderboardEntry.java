package com.hackathon.hackathon_backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LeaderboardEntry {
    private Long teamId;
    private String teamName;
    private Integer totalScore;
    private Integer solvedTasks;
}