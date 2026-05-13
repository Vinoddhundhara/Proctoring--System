package com.proctoring.repository;

import com.proctoring.model.ExamSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ExamSessionRepository extends JpaRepository<ExamSession, Long> {
    
    Optional<ExamSession> findBySessionId(String sessionId);
    
    List<ExamSession> findByUserId(String userId);
    
    List<ExamSession> findByStatus(String status);
    
    List<ExamSession> findAllByOrderByStartTimeDesc();
}
