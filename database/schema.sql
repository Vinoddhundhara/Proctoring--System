-- ============================================
-- Proctoring System Database Schema
-- ============================================

-- Create Database
CREATE DATABASE IF NOT EXISTS proctoring_db;
USE proctoring_db;

-- ============================================
-- Table: exam_sessions
-- Stores exam session information
-- ============================================
CREATE TABLE IF NOT EXISTS exam_sessions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    session_id VARCHAR(255) NOT NULL UNIQUE,
    user_id VARCHAR(255) NOT NULL,
    user_name VARCHAR(255) NOT NULL,
    exam_name VARCHAR(255) NOT NULL,
    start_time DATETIME NOT NULL,
    end_time DATETIME NULL,
    duration VARCHAR(50) NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'active',
    warning_count INT DEFAULT 0,
    recording_path VARCHAR(500) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_session_id (session_id),
    INDEX idx_user_id (user_id),
    INDEX idx_status (status),
    INDEX idx_start_time (start_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: event_logs
-- Stores all monitoring events
-- ============================================
CREATE TABLE IF NOT EXISTS event_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    session_id VARCHAR(255) NOT NULL,
    user_id VARCHAR(255) NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    event_message TEXT NOT NULL,
    timestamp DATETIME NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_session_id (session_id),
    INDEX idx_user_id (user_id),
    INDEX idx_event_type (event_type),
    INDEX idx_timestamp (timestamp),
    
    FOREIGN KEY (session_id) REFERENCES exam_sessions(session_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: recordings
-- Stores recording file metadata
-- ============================================
CREATE TABLE IF NOT EXISTS recordings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    session_id VARCHAR(255) NOT NULL,
    user_id VARCHAR(255) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size BIGINT NULL,
    chunk_number INT NULL,
    uploaded_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_session_id (session_id),
    INDEX idx_user_id (user_id),
    INDEX idx_uploaded_at (uploaded_at),
    
    FOREIGN KEY (session_id) REFERENCES exam_sessions(session_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Insert Sample Data (Optional - for testing)
-- ============================================

-- Sample exam session
INSERT INTO exam_sessions (
    session_id, user_id, user_name, exam_name, 
    start_time, status, warning_count
) VALUES (
    'SESSION_demo_001',
    'student123',
    'John Doe',
    'Data Structures Final',
    NOW(),
    'active',
    0
);

-- Sample events
INSERT INTO event_logs (session_id, user_id, event_type, event_message, timestamp) VALUES
('SESSION_demo_001', 'student123', 'SESSION_START', 'Exam session started', NOW()),
('SESSION_demo_001', 'student123', 'TAB_SWITCH', 'Student switched tabs', DATE_ADD(NOW(), INTERVAL 5 MINUTE)),
('SESSION_demo_001', 'student123', 'FULLSCREEN_EXIT', 'Student exited fullscreen', DATE_ADD(NOW(), INTERVAL 10 MINUTE));

-- ============================================
-- Useful Views
-- ============================================

-- View: Session Summary
CREATE OR REPLACE VIEW v_session_summary AS
SELECT 
    s.session_id,
    s.user_id,
    s.user_name,
    s.exam_name,
    s.start_time,
    s.end_time,
    s.status,
    s.warning_count,
    COUNT(DISTINCT e.id) as total_events,
    COUNT(DISTINCT r.id) as total_recordings,
    SUM(CASE WHEN e.event_type = 'TAB_SWITCH' THEN 1 ELSE 0 END) as tab_switches,
    SUM(CASE WHEN e.event_type = 'FULLSCREEN_EXIT' THEN 1 ELSE 0 END) as fullscreen_exits,
    SUM(CASE WHEN e.event_type = 'CAMERA_DISCONNECT' THEN 1 ELSE 0 END) as camera_disconnects,
    SUM(CASE WHEN e.event_type = 'COPY_ATTEMPT' THEN 1 ELSE 0 END) as copy_attempts
FROM exam_sessions s
LEFT JOIN event_logs e ON s.session_id = e.session_id
LEFT JOIN recordings r ON s.session_id = r.session_id
GROUP BY s.id;

-- View: Recent Activity
CREATE OR REPLACE VIEW v_recent_activity AS
SELECT 
    e.id,
    e.session_id,
    s.user_name,
    s.exam_name,
    e.event_type,
    e.event_message,
    e.timestamp
FROM event_logs e
JOIN exam_sessions s ON e.session_id = s.session_id
ORDER BY e.timestamp DESC
LIMIT 100;

-- ============================================
-- Stored Procedures
-- ============================================

-- Procedure: Get Session Statistics
DELIMITER //
CREATE PROCEDURE sp_get_session_stats()
BEGIN
    SELECT 
        COUNT(*) as total_sessions,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active_sessions,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_sessions,
        SUM(CASE WHEN status = 'flagged' THEN 1 ELSE 0 END) as flagged_sessions,
        SUM(warning_count) as total_warnings,
        AVG(warning_count) as avg_warnings_per_session
    FROM exam_sessions;
END //
DELIMITER ;

-- Procedure: Get Session Details
DELIMITER //
CREATE PROCEDURE sp_get_session_details(IN p_session_id VARCHAR(255))
BEGIN
    -- Session info
    SELECT * FROM exam_sessions WHERE session_id = p_session_id;
    
    -- Events
    SELECT * FROM event_logs WHERE session_id = p_session_id ORDER BY timestamp ASC;
    
    -- Recordings
    SELECT * FROM recordings WHERE session_id = p_session_id ORDER BY chunk_number ASC;
END //
DELIMITER ;

-- Procedure: Clean Old Sessions (older than 90 days)
DELIMITER //
CREATE PROCEDURE sp_cleanup_old_sessions(IN days_old INT)
BEGIN
    DELETE FROM exam_sessions 
    WHERE created_at < DATE_SUB(NOW(), INTERVAL days_old DAY);
    
    SELECT ROW_COUNT() as deleted_sessions;
END //
DELIMITER ;

-- ============================================
-- Useful Queries
-- ============================================

-- Query 1: Get all flagged sessions
-- SELECT * FROM exam_sessions WHERE status = 'flagged' ORDER BY warning_count DESC;

-- Query 2: Get violation summary by student
-- SELECT 
--     user_id,
--     user_name,
--     COUNT(*) as total_sessions,
--     SUM(warning_count) as total_warnings,
--     AVG(warning_count) as avg_warnings
-- FROM exam_sessions
-- GROUP BY user_id, user_name
-- ORDER BY total_warnings DESC;

-- Query 3: Get event timeline for a session
-- SELECT 
--     event_type,
--     event_message,
--     timestamp,
--     TIMESTAMPDIFF(MINUTE, 
--         (SELECT MIN(timestamp) FROM event_logs WHERE session_id = 'SESSION_ID'), 
--         timestamp
--     ) as minutes_from_start
-- FROM event_logs
-- WHERE session_id = 'SESSION_ID'
-- ORDER BY timestamp ASC;

-- Query 4: Get sessions with most violations
-- SELECT 
--     s.session_id,
--     s.user_name,
--     s.exam_name,
--     s.warning_count,
--     COUNT(e.id) as total_events
-- FROM exam_sessions s
-- LEFT JOIN event_logs e ON s.session_id = e.session_id
-- GROUP BY s.id
-- ORDER BY s.warning_count DESC, total_events DESC
-- LIMIT 10;

-- Query 5: Get recording storage usage
-- SELECT 
--     user_id,
--     COUNT(*) as total_recordings,
--     SUM(file_size) as total_size_bytes,
--     ROUND(SUM(file_size) / 1024 / 1024, 2) as total_size_mb,
--     ROUND(SUM(file_size) / 1024 / 1024 / 1024, 2) as total_size_gb
-- FROM recordings
-- GROUP BY user_id
-- ORDER BY total_size_bytes DESC;

-- ============================================
-- Maintenance Queries
-- ============================================

-- Check table sizes
-- SELECT 
--     table_name,
--     ROUND(((data_length + index_length) / 1024 / 1024), 2) AS size_mb
-- FROM information_schema.TABLES
-- WHERE table_schema = 'proctoring_db'
-- ORDER BY size_mb DESC;

-- Optimize tables
-- OPTIMIZE TABLE exam_sessions;
-- OPTIMIZE TABLE event_logs;
-- OPTIMIZE TABLE recordings;

-- Backup database
-- mysqldump -u root -p proctoring_db > backup_proctoring_db.sql

-- Restore database
-- mysql -u root -p proctoring_db < backup_proctoring_db.sql

-- ============================================
-- Security: Create Application User
-- ============================================

-- Create dedicated user for application
CREATE USER IF NOT EXISTS 'proctoring_user'@'localhost' IDENTIFIED BY 'proctoring123';

-- Grant necessary privileges
GRANT SELECT, INSERT, UPDATE, DELETE ON proctoring_db.* TO 'proctoring_user'@'localhost';

-- Apply changes
FLUSH PRIVILEGES;

-- Verify user
-- SELECT User, Host FROM mysql.user WHERE User = 'proctoring_user';

-- ============================================
-- End of Schema
-- ============================================
