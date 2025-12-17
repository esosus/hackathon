package com.hackathon.hackathon_backend.mapper;

import com.hackathon.hackathon_backend.entity.Submission;
import com.hackathon.hackathon_backend.dto.response.SubmissionResponse;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import java.util.List;

@Mapper(componentModel = "spring")
public interface SubmissionMapper {
    
    @Mapping(source = "task.id", target = "taskId")
    @Mapping(source = "team.id", target = "teamId")
    SubmissionResponse toResponse(Submission submission);
    
    List<SubmissionResponse> toResponseList(List<Submission> submissions);
}