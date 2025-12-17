package com.hackathon.hackathon_backend.repository;

import com.hackathon.hackathon_backend.entity.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByHackathonId(Long hackathonId);
}