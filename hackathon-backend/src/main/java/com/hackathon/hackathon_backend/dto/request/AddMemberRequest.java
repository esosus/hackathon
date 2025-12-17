package com.hackathon.hackathon_backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class AddMemberRequest {
    
    @NotBlank(message = "Username is required")
    private String username;
}