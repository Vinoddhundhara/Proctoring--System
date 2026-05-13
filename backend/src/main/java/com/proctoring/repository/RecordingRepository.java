package com.proctoring.repository;

import com.proctoring.model.Recording;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RecordingRepository extends JpaRepository<Recording, Long> {
    
    List<Recording> findBySessionId(String sessionId);
    
    List<Recording> findByUserId(String userId);
    
    List<Recording> findBySessionIdOrderByChunkNumberAsc(String sessionId);
}
