package com.hackathon.hackathon_backend.repository;

import com.hackathon.hackathon_backend.entity.Submission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface SubmissionRepository extends JpaRepository<Submission, Long> {
    List<Submission> findByTaskId(Long taskId);
    List<Submission> findByTeamIdAndTaskId(Long teamId, Long taskId);
    List<Submission> findByTeamId(Long teamId);
}