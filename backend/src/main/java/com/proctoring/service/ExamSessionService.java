package com.proctoring.service;

import com.proctoring.model.ExamSession;
import com.proctoring.repository.ExamSessionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class ExamSessionService {

    private final ExamSessionRepository sessionRepository;

    @Transactional
    public ExamSession createSession(String sessionId, String userId, String userName, String examName) {
        log.info("Creating new exam session: {}", sessionId);
        
        ExamSession session = new ExamSession();
        session.setSessionId(sessionId);
        session.setUserId(userId);
        session.setUserName(userName);
        session.setExamName(examName);
        session.setStartTime(LocalDateTime.now());
        session.setStatus("active");
        session.setWarningCount(0);
        
        return sessionRepository.save(session);
    }

    @Transactional
    public ExamSession updateSession(String sessionId, String status, Integer warningCount) {
        log.info("Updating session: {} - Status: {}, Warnings: {}", sessionId, status, warningCount);
        
        Optional<ExamSession> optionalSession = sessionRepository.findBySessionId(sessionId);
        
        if (optionalSession.isPresent()) {
            ExamSession session = optionalSession.get();
            
            if (status != null) {
                session.setStatus(status);
            }
            
            if (warningCount != null) {
                session.setWarningCount(warningCount);
            }
            
            return sessionRepository.save(session);
        }
        
        throw new RuntimeException("Session not found: " + sessionId);
    }

    @Transactional
    public ExamSession endSession(String sessionId) {
        log.info("Ending session: {}", sessionId);
        
        Optional<ExamSession> optionalSession = sessionRepository.findBySessionId(sessionId);
        
        if (optionalSession.isPresent()) {
            ExamSession session = optionalSession.get();
            session.setEndTime(LocalDateTime.now());
            session.setStatus("completed");
            
            return sessionRepository.save(session);
        }
        
        throw new RuntimeException("Session not found: " + sessionId);
    }

    public Optional<ExamSession> getSessionById(String sessionId) {
        return sessionRepository.findBySessionId(sessionId);
    }

    public List<ExamSession> getAllSessions() {
        return sessionRepository.findAllByOrderByStartTimeDesc();
    }

    public List<ExamSession> getSessionsByStatus(String status) {
        return sessionRepository.findByStatus(status);
    }

    public List<ExamSession> getSessionsByUserId(String userId) {
        return sessionRepository.findByUserId(userId);
    }

    @Transactional
    public void incrementWarningCount(String sessionId) {
        Optional<ExamSession> optionalSession = sessionRepository.findBySessionId(sessionId);
        
        if (optionalSession.isPresent()) {
            ExamSession session = optionalSession.get();
            session.setWarningCount(session.getWarningCount() + 1);
            
            // Flag session if warnings exceed threshold
            if (session.getWarningCount() >= 3) {
                session.setStatus("flagged");
            }
            
            sessionRepository.save(session);
        }
    }
}
