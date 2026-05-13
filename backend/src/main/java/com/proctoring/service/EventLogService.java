package com.proctoring.service;

import com.proctoring.model.EventLog;
import com.proctoring.repository.EventLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class EventLogService {

    private final EventLogRepository eventLogRepository;
    private final ExamSessionService sessionService;

    @Transactional
    public EventLog logEvent(String sessionId, String userId, String eventType, String eventMessage, String timestamp) {
        log.info("Logging event - Session: {}, Type: {}, Message: {}", sessionId, eventType, eventMessage);
        
        EventLog eventLog = new EventLog();
        eventLog.setSessionId(sessionId);
        eventLog.setUserId(userId);
        eventLog.setEventType(eventType);
        eventLog.setEventMessage(eventMessage);
        
        // Parse timestamp or use current time
        if (timestamp != null && !timestamp.isEmpty()) {
            try {
                eventLog.setTimestamp(LocalDateTime.parse(timestamp, DateTimeFormatter.ISO_DATE_TIME));
            } catch (Exception e) {
                log.warn("Failed to parse timestamp, using current time: {}", e.getMessage());
                eventLog.setTimestamp(LocalDateTime.now());
            }
        } else {
            eventLog.setTimestamp(LocalDateTime.now());
        }
        
        // Increment warning count for violation events
        if (isViolationEvent(eventType)) {
            sessionService.incrementWarningCount(sessionId);
        }
        
        return eventLogRepository.save(eventLog);
    }

    public List<EventLog> getEventsBySessionId(String sessionId) {
        return eventLogRepository.findBySessionIdOrderByTimestampAsc(sessionId);
    }

    public List<EventLog> getEventsByUserId(String userId) {
        return eventLogRepository.findByUserId(userId);
    }

    public List<EventLog> getAllEvents() {
        return eventLogRepository.findAll();
    }

    public Long countEventsByType(String sessionId, String eventType) {
        return eventLogRepository.countBySessionIdAndEventType(sessionId, eventType);
    }

    private boolean isViolationEvent(String eventType) {
        return eventType.equals("TAB_SWITCH") ||
               eventType.equals("FULLSCREEN_EXIT") ||
               eventType.equals("CAMERA_DISCONNECT") ||
               eventType.equals("COPY_ATTEMPT") ||
               eventType.equals("PASTE_ATTEMPT");
    }
}
