package com.hackathon.hackathon_backend.mapper;

import com.hackathon.hackathon_backend.entity.Hackathon;
import com.hackathon.hackathon_backend.dto.response.HackathonResponse;
import org.mapstruct.Mapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import java.util.List;
import java.util.stream.Collectors;

@Mapper(componentModel = "spring")
public interface HackathonMapper {
    
    HackathonResponse toResponse(Hackathon hackathon);
    
    List<HackathonResponse> toResponseList(List<Hackathon> hackathons);
    
    default Page<HackathonResponse> toResponsePage(Page<Hackathon> hackathons) {
        List<HackathonResponse> responses = hackathons.getContent().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
        return new PageImpl<>(responses, hackathons.getPageable(), hackathons.getTotalElements());
    }
}