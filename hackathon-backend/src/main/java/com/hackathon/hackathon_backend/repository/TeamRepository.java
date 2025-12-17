package com.hackathon.hackathon_backend.repository;

import com.hackathon.hackathon_backend.entity.Team;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface TeamRepository extends JpaRepository<Team, Long> {
    Page<Team> findAll(Pageable pageable);
    List<Team> findByHackathonsId(Long hackathonId);
    
    // Проверка, является ли пользователь капитаном какой-либо команды
    Optional<Team> findByCaptainId(Long captainId);
    
    // Проверка, участвует ли команда в конкретном хакатоне
    @Query("SELECT CASE WHEN COUNT(t) > 0 THEN true ELSE false END FROM Team t JOIN t.hackathons h WHERE t.id = :teamId AND h.id = :hackathonId")
    boolean existsByIdAndHackathonsId(@Param("teamId") Long teamId, @Param("hackathonId") Long hackathonId);
    
    // Проверка, участвует ли пользователь в команде, которая зарегистрирована на хакатон
    @Query("SELECT CASE WHEN COUNT(t) > 0 THEN true ELSE false END FROM Team t JOIN t.members m JOIN t.hackathons h WHERE m.id = :userId AND h.id = :hackathonId")
    boolean existsByMemberIdAndHackathonId(@Param("userId") Long userId, @Param("hackathonId") Long hackathonId);
    
    // Найти команду, в которой пользователь является участником
    @Query("SELECT t FROM Team t JOIN t.members m WHERE m.id = :userId")
    List<Team> findByMemberId(@Param("userId") Long userId);
    
    // Найти команду пользователя с загруженными хакатонами
    @Query("SELECT DISTINCT t FROM Team t JOIN FETCH t.hackathons h JOIN t.members m WHERE m.id = :userId AND h.id = :hackathonId")
    Optional<Team> findByMemberIdAndHackathonId(@Param("userId") Long userId, @Param("hackathonId") Long hackathonId);
}