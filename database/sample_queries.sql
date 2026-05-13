-- ============================================
-- Sample Queries for Proctoring System
-- ============================================

USE proctoring_db;

-- ============================================
-- 1. BASIC QUERIES
-- ============================================

-- View all sessions
SELECT * FROM exam_sessions ORDER BY start_time DESC;

-- View all events
SELECT * FROM event_logs ORDER BY timestamp DESC LIMIT 50;

-- View all recordings
SELECT * FROM recordings ORDER BY uploaded_at DESC;

-- Count total records
SELECT 
    (SELECT COUNT(*) FROM exam_sessions) as total_sessions,
    (SELECT COUNT(*) FROM event_logs) as total_events,
    (SELECT COUNT(*) FROM recordings) as total_recordings;

-- ============================================
-- 2. SESSION QUERIES
-- ============================================

-- Get active sessions
SELECT 
    session_id,
    user_name,
    exam_name,
    start_time,
    warning_count
FROM exam_sessions
WHERE status = 'active'
ORDER BY start_time DESC;

-- Get completed sessions
SELECT 
    session_id,
    user_name,
    exam_name,
    start_time,
    end_time,
    TIMESTAMPDIFF(MINUTE, start_time, end_time) as duration_minutes,
    warning_count
FROM exam_sessions
WHERE status = 'completed'
ORDER BY end_time DESC;

-- Get flagged sessions (high violations)
SELECT 
    session_id,
    user_name,
    exam_name,
    warning_count,
    start_time
FROM exam_sessions
WHERE status = 'flagged' OR warning_count >= 3
ORDER BY warning_count DESC;

-- Get session by ID
SELECT * FROM exam_sessions 
WHERE session_id = 'SESSION_student123_1234567890';

-- Get sessions by user
SELECT * FROM exam_sessions 
WHERE user_id = 'student123'
ORDER BY start_time DESC;

-- ============================================
-- 3. EVENT QUERIES
-- ============================================

-- Get all events for a session
SELECT 
    event_type,
    event_message,
    timestamp,
    TIMESTAMPDIFF(SECOND, 
        (SELECT MIN(timestamp) FROM event_logs WHERE session_id = 'SESSION_ID'), 
        timestamp
    ) as seconds_from_start
FROM event_logs
WHERE session_id = 'SESSION_ID'
ORDER BY timestamp ASC;

-- Count events by type for a session
SELECT 
    event_type,
    COUNT(*) as count
FROM event_logs
WHERE session_id = 'SESSION_ID'
GROUP BY event_type
ORDER BY count DESC;

-- Get violation events only
SELECT 
    e.session_id,
    s.user_name,
    e.event_type,
    e.event_message,
    e.timestamp
FROM event_logs e
JOIN exam_sessions s ON e.session_id = s.session_id
WHERE e.event_type IN ('TAB_SWITCH', 'FULLSCREEN_EXIT', 'CAMERA_DISCONNECT', 'COPY_ATTEMPT', 'PASTE_ATTEMPT')
ORDER BY e.timestamp DESC;

-- Get recent activity (last 24 hours)
SELECT 
    e.session_id,
    s.user_name,
    s.exam_name,
    e.event_type,
    e.event_message,
    e.timestamp
FROM event_logs e
JOIN exam_sessions s ON e.session_id = s.session_id
WHERE e.timestamp >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
ORDER BY e.timestamp DESC;

-- ============================================
-- 4. STATISTICS QUERIES
-- ============================================

-- Overall statistics
SELECT 
    COUNT(*) as total_sessions,
    SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active,
    SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
    SUM(CASE WHEN status = 'flagged' THEN 1 ELSE 0 END) as flagged,
    SUM(warning_count) as total_warnings,
    AVG(warning_count) as avg_warnings,
    MAX(warning_count) as max_warnings
FROM exam_sessions;

-- Violations by type (all sessions)
SELECT 
    event_type,
    COUNT(*) as total_count,
    COUNT(DISTINCT session_id) as affected_sessions
FROM event_logs
WHERE event_type IN ('TAB_SWITCH', 'FULLSCREEN_EXIT', 'CAMERA_DISCONNECT', 'COPY_ATTEMPT', 'PASTE_ATTEMPT')
GROUP BY event_type
ORDER BY total_count DESC;

-- Student violation summary
SELECT 
    s.user_id,
    s.user_name,
    COUNT(DISTINCT s.session_id) as total_exams,
    SUM(s.warning_count) as total_warnings,
    AVG(s.warning_count) as avg_warnings_per_exam,
    SUM(CASE WHEN s.status = 'flagged' THEN 1 ELSE 0 END) as flagged_exams,
    COUNT(DISTINCT e.id) as total_events
FROM exam_sessions s
LEFT JOIN event_logs e ON s.session_id = e.session_id
GROUP BY s.user_id, s.user_name
ORDER BY total_warnings DESC;

-- Daily session count
SELECT 
    DATE(start_time) as exam_date,
    COUNT(*) as sessions_count,
    SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
    SUM(CASE WHEN status = 'flagged' THEN 1 ELSE 0 END) as flagged,
    SUM(warning_count) as total_warnings
FROM exam_sessions
GROUP BY DATE(start_time)
ORDER BY exam_date DESC;

-- Hourly distribution
SELECT 
    HOUR(start_time) as hour_of_day,
    COUNT(*) as session_count
FROM exam_sessions
GROUP BY HOUR(start_time)
ORDER BY hour_of_day;

-- ============================================
-- 5. RECORDING QUERIES
-- ============================================

-- Get recordings for a session
SELECT 
    file_name,
    file_path,
    ROUND(file_size / 1024 / 1024, 2) as size_mb,
    chunk_number,
    uploaded_at
FROM recordings
WHERE session_id = 'SESSION_ID'
ORDER BY chunk_number ASC;

-- Total storage used
SELECT 
    COUNT(*) as total_files,
    SUM(file_size) as total_bytes,
    ROUND(SUM(file_size) / 1024 / 1024, 2) as total_mb,
    ROUND(SUM(file_size) / 1024 / 1024 / 1024, 2) as total_gb
FROM recordings;

-- Storage by user
SELECT 
    user_id,
    COUNT(*) as file_count,
    ROUND(SUM(file_size) / 1024 / 1024, 2) as total_mb
FROM recordings
GROUP BY user_id
ORDER BY total_mb DESC;

-- Storage by session
SELECT 
    r.session_id,
    s.user_name,
    s.exam_name,
    COUNT(r.id) as chunk_count,
    ROUND(SUM(r.file_size) / 1024 / 1024, 2) as total_mb
FROM recordings r
JOIN exam_sessions s ON r.session_id = s.session_id
GROUP BY r.session_id
ORDER BY total_mb DESC;

-- ============================================
-- 6. ADVANCED QUERIES
-- ============================================

-- Sessions with timeline
SELECT 
    s.session_id,
    s.user_name,
    s.exam_name,
    s.start_time,
    s.end_time,
    s.warning_count,
    GROUP_CONCAT(
        CONCAT(e.event_type, ' at ', TIME(e.timestamp))
        ORDER BY e.timestamp
        SEPARATOR ' | '
    ) as event_timeline
FROM exam_sessions s
LEFT JOIN event_logs e ON s.session_id = e.session_id
GROUP BY s.id
ORDER BY s.start_time DESC;

-- Find suspicious patterns (multiple violations in short time)
SELECT 
    session_id,
    COUNT(*) as violation_count,
    MIN(timestamp) as first_violation,
    MAX(timestamp) as last_violation,
    TIMESTAMPDIFF(MINUTE, MIN(timestamp), MAX(timestamp)) as time_span_minutes
FROM event_logs
WHERE event_type IN ('TAB_SWITCH', 'FULLSCREEN_EXIT', 'CAMERA_DISCONNECT', 'COPY_ATTEMPT')
GROUP BY session_id
HAVING violation_count >= 3 AND time_span_minutes <= 10
ORDER BY violation_count DESC;

-- Compare student performance
SELECT 
    s1.user_name,
    COUNT(DISTINCT s1.session_id) as exams_taken,
    AVG(s1.warning_count) as avg_warnings,
    (SELECT AVG(warning_count) FROM exam_sessions) as overall_avg_warnings,
    CASE 
        WHEN AVG(s1.warning_count) > (SELECT AVG(warning_count) FROM exam_sessions) 
        THEN 'Above Average Violations'
        ELSE 'Below Average Violations'
    END as performance
FROM exam_sessions s1
GROUP BY s1.user_id, s1.user_name
ORDER BY avg_warnings DESC;

-- Session duration analysis
SELECT 
    exam_name,
    COUNT(*) as session_count,
    AVG(TIMESTAMPDIFF(MINUTE, start_time, end_time)) as avg_duration_minutes,
    MIN(TIMESTAMPDIFF(MINUTE, start_time, end_time)) as min_duration_minutes,
    MAX(TIMESTAMPDIFF(MINUTE, start_time, end_time)) as max_duration_minutes
FROM exam_sessions
WHERE end_time IS NOT NULL
GROUP BY exam_name;

-- ============================================
-- 7. REPORTING QUERIES
-- ============================================

-- Weekly report
SELECT 
    YEARWEEK(start_time) as year_week,
    COUNT(*) as total_sessions,
    SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
    SUM(CASE WHEN status = 'flagged' THEN 1 ELSE 0 END) as flagged,
    SUM(warning_count) as total_warnings,
    COUNT(DISTINCT user_id) as unique_students
FROM exam_sessions
GROUP BY YEARWEEK(start_time)
ORDER BY year_week DESC;

-- Exam-wise summary
SELECT 
    exam_name,
    COUNT(*) as total_attempts,
    COUNT(DISTINCT user_id) as unique_students,
    AVG(warning_count) as avg_warnings,
    SUM(CASE WHEN status = 'flagged' THEN 1 ELSE 0 END) as flagged_count,
    ROUND(SUM(CASE WHEN status = 'flagged' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) as flagged_percentage
FROM exam_sessions
GROUP BY exam_name
ORDER BY total_attempts DESC;

-- Top violators
SELECT 
    s.user_id,
    s.user_name,
    COUNT(DISTINCT s.session_id) as exam_count,
    SUM(s.warning_count) as total_warnings,
    COUNT(e.id) as total_violation_events,
    GROUP_CONCAT(DISTINCT e.event_type ORDER BY e.event_type) as violation_types
FROM exam_sessions s
JOIN event_logs e ON s.session_id = e.session_id
WHERE e.event_type IN ('TAB_SWITCH', 'FULLSCREEN_EXIT', 'CAMERA_DISCONNECT', 'COPY_ATTEMPT')
GROUP BY s.user_id, s.user_name
HAVING total_warnings >= 3
ORDER BY total_warnings DESC
LIMIT 10;

-- ============================================
-- 8. MAINTENANCE QUERIES
-- ============================================

-- Find orphaned records (events without sessions)
SELECT COUNT(*) as orphaned_events
FROM event_logs e
LEFT JOIN exam_sessions s ON e.session_id = s.session_id
WHERE s.session_id IS NULL;

-- Find orphaned recordings
SELECT COUNT(*) as orphaned_recordings
FROM recordings r
LEFT JOIN exam_sessions s ON r.session_id = s.session_id
WHERE s.session_id IS NULL;

-- Delete old completed sessions (older than 90 days)
-- DELETE FROM exam_sessions 
-- WHERE status = 'completed' 
-- AND end_time < DATE_SUB(NOW(), INTERVAL 90 DAY);

-- Archive old sessions (move to archive table)
-- CREATE TABLE exam_sessions_archive LIKE exam_sessions;
-- INSERT INTO exam_sessions_archive 
-- SELECT * FROM exam_sessions 
-- WHERE end_time < DATE_SUB(NOW(), INTERVAL 90 DAY);

-- ============================================
-- 9. PERFORMANCE QUERIES
-- ============================================

-- Check table sizes
SELECT 
    table_name,
    table_rows,
    ROUND(((data_length + index_length) / 1024 / 1024), 2) AS size_mb,
    ROUND((data_length / 1024 / 1024), 2) AS data_mb,
    ROUND((index_length / 1024 / 1024), 2) AS index_mb
FROM information_schema.TABLES
WHERE table_schema = 'proctoring_db'
ORDER BY (data_length + index_length) DESC;

-- Check index usage
SHOW INDEX FROM exam_sessions;
SHOW INDEX FROM event_logs;
SHOW INDEX FROM recordings;

-- Analyze query performance
EXPLAIN SELECT * FROM exam_sessions WHERE user_id = 'student123';
EXPLAIN SELECT * FROM event_logs WHERE session_id = 'SESSION_ID';

-- ============================================
-- 10. EXPORT QUERIES
-- ============================================

-- Export session data to CSV format
SELECT 
    session_id,
    user_id,
    user_name,
    exam_name,
    DATE_FORMAT(start_time, '%Y-%m-%d %H:%i:%s') as start_time,
    DATE_FORMAT(end_time, '%Y-%m-%d %H:%i:%s') as end_time,
    status,
    warning_count
FROM exam_sessions
INTO OUTFILE '/tmp/sessions_export.csv'
FIELDS TERMINATED BY ','
ENCLOSED BY '"'
LINES TERMINATED BY '\n';

-- Note: Adjust file path based on your MySQL secure_file_priv setting
-- Check with: SHOW VARIABLES LIKE 'secure_file_priv';

-- ============================================
-- End of Sample Queries
-- ============================================
