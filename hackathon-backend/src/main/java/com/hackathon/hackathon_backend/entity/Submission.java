package com.hackathon.hackathon_backend.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "submissions")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(of = "id")
@ToString(exclude = {"team", "task"})
public class Submission {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "team_id", nullable = false)
    private Team team;
    
    @ManyToOne
    @JoinColumn(name = "task_id", nullable = false)
    private Task task;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status;
    
    public enum Status {
        SUBMITTED, CHECKING, CHECKED
    }
    
    @Enumerated(EnumType.STRING)
    @Column(name = "code_language")
    private CodeLanguage codeLanguage;
    
    public enum CodeLanguage {
        PYTHON, JAVA, JAVASCRIPT, CSHARP, CPP, GO, RUST, OTHER
    }
    
    @Column(columnDefinition = "TEXT")
    private String code;
    
    @Column(name = "score")
    private Integer score;
    
    @Column(name = "submitted_at")
    private LocalDateTime submittedAt;
    
    @Column(name = "checked_at")
    private LocalDateTime checkedAt;
}