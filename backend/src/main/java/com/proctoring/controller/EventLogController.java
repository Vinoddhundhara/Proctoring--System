package com.proctoring.controller;

import com.proctoring.dto.EventLogRequest;
import com.proctoring.model.EventLog;
import com.proctoring.service.EventLogService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/events")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*")
public class EventLogController {

    private final EventLogService eventLogService;

    @PostMapping("/log")
    public ResponseEntity<?> logEvent(@Valid @RequestBody EventLogRequest request) {
        try {
            EventLog eventLog = eventLogService.logEvent(
                request.getSessionId(),
                request.getUserId(),
                request.getEventType(),
                request.getEventMessage(),
                request.getTimestamp()
            );
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Event logged successfully",
                "event", eventLog
            ));
        } catch (Exception e) {
            log.error("Error logging event", e);
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to log event: " + e.getMessage()
            ));
        }
    }

    @GetMapping("/session/{sessionId}")
    public ResponseEntity<?> getEventsBySession(@PathVariable String sessionId) {
        try {
            List<EventLog> events = eventLogService.getEventsBySessionId(sessionId);
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "events", events,
                "count", events.size()
            ));
        } catch (Exception e) {
            log.error("Error fetching events", e);
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to fetch events: " + e.getMessage()
            ));
        }
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getEventsByUser(@PathVariable String userId) {
        try {
            List<EventLog> events = eventLogService.getEventsByUserId(userId);
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "events", events,
                "count", events.size()
            ));
        } catch (Exception e) {
            log.error("Error fetching user events", e);
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to fetch events: " + e.getMessage()
            ));
        }
    }

    @GetMapping("/all")
    public ResponseEntity<?> getAllEvents() {
        try {
            List<EventLog> events = eventLogService.getAllEvents();
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "events", events,
                "count", events.size()
            ));
        } catch (Exception e) {
            log.error("Error fetching all events", e);
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to fetch events: " + e.getMessage()
            ));
        }
    }

    @GetMapping("/count/{sessionId}/{eventType}")
    public ResponseEntity<?> countEventsByType(
            @PathVariable String sessionId,
            @PathVariable String eventType) {
        try {
            Long count = eventLogService.countEventsByType(sessionId, eventType);
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "sessionId", sessionId,
                "eventType", eventType,
                "count", count
            ));
        } catch (Exception e) {
            log.error("Error counting events", e);
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to count events: " + e.getMessage()
            ));
        }
    }
}
