package com.proctoring.repository;

import com.proctoring.model.EventLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EventLogRepository extends JpaRepository<EventLog, Long> {
    
    List<EventLog> findBySessionId(String sessionId);
    
    List<EventLog> findByUserId(String userId);
    
    List<EventLog> findBySessionIdOrderByTimestampAsc(String sessionId);
    
    List<EventLog> findByEventType(String eventType);
    
    Long countBySessionIdAndEventType(String sessionId, String eventType);
}
