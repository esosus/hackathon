package com.hackathon.hackathon_backend.scheduler;

import com.hackathon.hackathon_backend.service.HackathonService;
import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@AllArgsConstructor
@Slf4j
public class HackathonStatusScheduler {

    private final HackathonService hackathonService;

    // Запускается каждые 5 минут
    @Scheduled(fixedRate = 300000)
    public void updateHackathonStatuses() {
        log.info("Running scheduled hackathon status update");
        try {
            hackathonService.updateHackathonStatuses();
            log.info("Hackathon statuses updated successfully");
        } catch (Exception e) {
            log.error("Error updating hackathon statuses", e);
        }
    }
}