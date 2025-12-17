package com.hackathon.hackathon_backend.dto.response;

import com.hackathon.hackathon_backend.dto.response.UserResponse;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.Set;

@Data
public class TeamResponse {
    private Long id;
    private String name;
    private String description;
    private UserResponse captain;
    private LocalDateTime createdAt;
    private Set<UserResponse> members;
}