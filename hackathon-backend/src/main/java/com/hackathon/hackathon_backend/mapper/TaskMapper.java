package com.hackathon.hackathon_backend.mapper;

import com.hackathon.hackathon_backend.entity.Task;
import com.hackathon.hackathon_backend.dto.response.TaskResponse;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import java.util.List;

@Mapper(componentModel = "spring", uses = {HackathonMapper.class})
public interface TaskMapper {
    
    @Mapping(source = "hackathon.id", target = "hackathonId")
    @Mapping(source = "hackathon", target = "hackathon")
    TaskResponse toResponse(Task task);
    
    List<TaskResponse> toResponseList(List<Task> tasks);
}