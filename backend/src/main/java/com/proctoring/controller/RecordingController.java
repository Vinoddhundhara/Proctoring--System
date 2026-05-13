package com.proctoring.controller;

import com.proctoring.model.Recording;
import com.proctoring.service.RecordingService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/recording")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*")
public class RecordingController {

    private final RecordingService recordingService;

    @PostMapping("/upload")
    public ResponseEntity<?> uploadRecording(
            @RequestParam("sessionId") String sessionId,
            @RequestParam("userId") String userId,
            @RequestParam("chunk") MultipartFile chunk,
            @RequestParam(value = "chunkNumber", defaultValue = "0") Integer chunkNumber) {
        try {
            log.info("Receiving recording chunk - Session: {}, Chunk: {}, Size: {} bytes", 
                     sessionId, chunkNumber, chunk.getSize());
            
            Recording recording = recordingService.saveRecording(sessionId, userId, chunk, chunkNumber);
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Recording chunk uploaded successfully",
                "recording", recording
            ));
        } catch (Exception e) {
            log.error("Error uploading recording", e);
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to upload recording: " + e.getMessage()
            ));
        }
    }

    @GetMapping("/session/{sessionId}")
    public ResponseEntity<?> getRecordingsBySession(@PathVariable String sessionId) {
        try {
            List<Recording> recordings = recordingService.getRecordingsBySessionId(sessionId);
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "recordings", recordings,
                "count", recordings.size()
            ));
        } catch (Exception e) {
            log.error("Error fetching recordings", e);
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to fetch recordings: " + e.getMessage()
            ));
        }
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getRecordingsByUser(@PathVariable String userId) {
        try {
            List<Recording> recordings = recordingService.getRecordingsByUserId(userId);
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "recordings", recordings,
                "count", recordings.size()
            ));
        } catch (Exception e) {
            log.error("Error fetching user recordings", e);
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to fetch recordings: " + e.getMessage()
            ));
        }
    }

    @GetMapping("/download/{recordingId}")
    public ResponseEntity<Resource> downloadRecording(@PathVariable Long recordingId) {
        try {
            File file = recordingService.getRecordingFile(recordingId);
            Resource resource = new FileSystemResource(file);
            
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + file.getName() + "\"")
                    .contentType(MediaType.parseMediaType("video/webm"))
                    .body(resource);
        } catch (Exception e) {
            log.error("Error downloading recording", e);
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/stream/{recordingId}")
    public ResponseEntity<Resource> streamRecording(@PathVariable Long recordingId) {
        try {
            File file = recordingService.getRecordingFile(recordingId);
            Resource resource = new FileSystemResource(file);
            
            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType("video/webm"))
                    .body(resource);
        } catch (Exception e) {
            log.error("Error streaming recording", e);
            return ResponseEntity.notFound().build();
        }
    }
}
