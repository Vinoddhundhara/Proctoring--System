package com.proctoring.service;

import com.proctoring.model.Recording;
import com.proctoring.repository.RecordingRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class RecordingService {

    private final RecordingRepository recordingRepository;

    @Value("${recording.storage.path:./recordings}")
    private String storagePath;

    @Transactional
    public Recording saveRecording(String sessionId, String userId, MultipartFile file, Integer chunkNumber) throws IOException {
        log.info("Saving recording chunk - Session: {}, Chunk: {}, Size: {} bytes", sessionId, chunkNumber, file.getSize());
        
        // Create storage directory if it doesn't exist
        Path storageDir = Paths.get(storagePath);
        if (!Files.exists(storageDir)) {
            Files.createDirectories(storageDir);
        }
        
        // Generate unique filename
        String fileName = String.format("%s_chunk_%d_%d.webm", sessionId, chunkNumber, System.currentTimeMillis());
        Path filePath = storageDir.resolve(fileName);
        
        // Save file to disk
        file.transferTo(filePath.toFile());
        
        // Save metadata to database
        Recording recording = new Recording();
        recording.setSessionId(sessionId);
        recording.setUserId(userId);
        recording.setFileName(fileName);
        recording.setFilePath(filePath.toString());
        recording.setFileSize(file.getSize());
        recording.setChunkNumber(chunkNumber);
        
        return recordingRepository.save(recording);
    }

    public List<Recording> getRecordingsBySessionId(String sessionId) {
        return recordingRepository.findBySessionIdOrderByChunkNumberAsc(sessionId);
    }

    public List<Recording> getRecordingsByUserId(String userId) {
        return recordingRepository.findByUserId(userId);
    }

    public File getRecordingFile(Long recordingId) {
        Recording recording = recordingRepository.findById(recordingId)
                .orElseThrow(() -> new RuntimeException("Recording not found"));
        
        return new File(recording.getFilePath());
    }

    public byte[] getRecordingBytes(Long recordingId) throws IOException {
        File file = getRecordingFile(recordingId);
        return Files.readAllBytes(file.toPath());
    }
}
