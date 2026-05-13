package com.proctoring.controller;

import com.proctoring.model.ExamSession;
import com.proctoring.service.ExamSessionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/sessions")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*")
public class SessionController {

    private final ExamSessionService sessionService;

    @PostMapping("/create")
    public ResponseEntity<?> createSession(@RequestBody Map<String, String> request) {
        try {
            String sessionId = request.get("sessionId");
            String userId = request.get("userId");
            String userName = request.get("userName");
            String examName = request.get("examName");
            
            ExamSession session = sessionService.createSession(sessionId, userId, userName, examName);
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Session created successfully",
                "session", session
            ));
        } catch (Exception e) {
            log.error("Error creating session", e);
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to create session: " + e.getMessage()
            ));
        }
    }

    @PutMapping("/update")
    public ResponseEntity<?> updateSession(@RequestBody Map<String, Object> request) {
        try {
            String sessionId = (String) request.get("sessionId");
            String status = (String) request.get("status");
            Integer warningCount = request.get("warningCount") != null ? 
                                   (Integer) request.get("warningCount") : null;
            
            ExamSession session = sessionService.updateSession(sessionId, status, warningCount);
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Session updated successfully",
                "session", session
            ));
        } catch (Exception e) {
            log.error("Error updating session", e);
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to update session: " + e.getMessage()
            ));
        }
    }

    @PostMapping("/end")
    public ResponseEntity<?> endSession(@RequestBody Map<String, String> request) {
        try {
            String sessionId = request.get("sessionId");
            ExamSession session = sessionService.endSession(sessionId);
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Session ended successfully",
                "session", session
            ));
        } catch (Exception e) {
            log.error("Error ending session", e);
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to end session: " + e.getMessage()
            ));
        }
    }

    @GetMapping("/{sessionId}")
    public ResponseEntity<?> getSession(@PathVariable String sessionId) {
        try {
            ExamSession session = sessionService.getSessionById(sessionId)
                    .orElseThrow(() -> new RuntimeException("Session not found"));
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "session", session
            ));
        } catch (Exception e) {
            log.error("Error fetching session", e);
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to fetch session: " + e.getMessage()
            ));
        }
    }

    @GetMapping("/all")
    public ResponseEntity<?> getAllSessions() {
        try {
            List<ExamSession> sessions = sessionService.getAllSessions();
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "sessions", sessions,
                "count", sessions.size()
            ));
        } catch (Exception e) {
            log.error("Error fetching sessions", e);
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to fetch sessions: " + e.getMessage()
            ));
        }
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<?> getSessionsByStatus(@PathVariable String status) {
        try {
            List<ExamSession> sessions = sessionService.getSessionsByStatus(status);
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "sessions", sessions,
                "count", sessions.size()
            ));
        } catch (Exception e) {
            log.error("Error fetching sessions by status", e);
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to fetch sessions: " + e.getMessage()
            ));
        }
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getSessionsByUserId(@PathVariable String userId) {
        try {
            List<ExamSession> sessions = sessionService.getSessionsByUserId(userId);
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "sessions", sessions,
                "count", sessions.size()
            ));
        } catch (Exception e) {
            log.error("Error fetching user sessions", e);
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to fetch sessions: " + e.getMessage()
            ));
        }
    }
}
