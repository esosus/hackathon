package com.hackathon.hackathon_backend.mapper;

import com.hackathon.hackathon_backend.entity.Team;
import com.hackathon.hackathon_backend.entity.User;
import com.hackathon.hackathon_backend.dto.response.TeamResponse;
import com.hackathon.hackathon_backend.dto.response.UserResponse;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import java.util.List;
import java.util.stream.Collectors;

@Mapper(componentModel = "spring")
public interface TeamMapper {
    
    @Mapping(source = "captain", target = "captain")
    @Mapping(source = "members", target = "members")
    TeamResponse toResponse(Team team);
    
    @Mapping(source = "id", target = "id")
    @Mapping(source = "email", target = "email")
    @Mapping(source = "username", target = "username")
    @Mapping(source = "firstName", target = "firstName")
    @Mapping(source = "lastName", target = "lastName")
    UserResponse toResponse(User user);
    
    default Page<TeamResponse> toResponsePage(Page<Team> teams) {
        List<TeamResponse> responses = teams.getContent().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
        return new PageImpl<>(responses, teams.getPageable(), teams.getTotalElements());
    }
    
    List<TeamResponse> toResponseList(List<Team> teams);
}