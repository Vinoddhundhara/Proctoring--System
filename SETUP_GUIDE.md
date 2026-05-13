# Complete Setup Guide - Step by Step

## Prerequisites Installation

### 1. Install Java 17
**Windows:**
- Download from: https://www.oracle.com/java/technologies/javase/jdk17-archive-downloads.html
- Install and verify:
```bash
java -version
```

**Linux:**
```bash
sudo apt update
sudo apt install openjdk-17-jdk -y
java -version
```

### 2. Install Maven
**Windows:**
- Download from: https://maven.apache.org/download.cgi
- Extract and add to PATH
- Verify:
```bash
mvn -version
```

**Linux:**
```bash
sudo apt install maven -y
mvn -version
```

### 3. Install MySQL
**Windows:**
- Download from: https://dev.mysql.com/downloads/installer/
- Install MySQL Server 8.0
- Remember the root password you set

**Linux:**
```bash
sudo apt update
sudo apt install mysql-server -y
sudo systemctl start mysql
sudo systemctl enable mysql
```

## Database Setup - Complete SQL Commands

### Step 1: Login to MySQL

**Windows:**
```bash
mysql -u root -p
```

**Linux:**
```bash
sudo mysql -u root -p
```

Enter your MySQL root password when prompted.

### Step 2: Create Database and User

```sql
-- Create the database
CREATE DATABASE proctoring_db;

-- Use the database
USE proctoring_db;

-- Create a dedicated user (optional but recommended)
CREATE USER 'proctoring_user'@'localhost' IDENTIFIED BY 'proctoring123';

-- Grant all privileges
GRANT ALL PRIVILEGES ON proctoring_db.* TO 'proctoring_user'@'localhost';

-- Apply changes
FLUSH PRIVILEGES;

-- Verify database was created
SHOW DATABASES;

-- Exit MySQL
EXIT;
```

### Step 3: Verify Database

```bash
# Login with new user
mysql -u proctoring_user -p proctoring_db
# Password: proctoring123
```

```sql
-- Check current database
SELECT DATABASE();

-- Show tables (will be empty initially - Spring Boot will create them)
SHOW TABLES;

EXIT;
```

## Backend Setup and Run

### Step 1: Navigate to Backend Directory

```bash
cd proctoring-system/backend
```

### Step 2: Update Database Configuration

Open `src/main/resources/application.properties` and verify/update:

```properties
# If using root user
spring.datasource.url=jdbc:mysql://localhost:3306/proctoring_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_ROOT_PASSWORD

# OR if using dedicated user
spring.datasource.url=jdbc:mysql://localhost:3306/proctoring_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC
spring.datasource.username=proctoring_user
spring.datasource.password=proctoring123
```

### Step 3: Build the Project

```bash
# Clean and build
mvn clean install

# If you want to skip tests
mvn clean install -DskipTests
```

**Expected output:**
```
[INFO] BUILD SUCCESS
[INFO] Total time: 30.123 s
```

### Step 4: Run the Backend

**Option A: Using Maven**
```bash
mvn spring-boot:run
```

**Option B: Using JAR file**
```bash
java -jar target/proctoring-system-1.0.0.jar
```

**Expected output:**
```
===========================================
Proctoring System Backend Started
Server running on: http://localhost:8080
===========================================
```

**Keep this terminal open!** Backend is now running.

### Step 5: Verify Backend is Running

Open a new terminal and test:

```bash
# Test API endpoint
curl http://localhost:8080/api/sessions/all
```

Expected response:
```json
{"success":true,"sessions":[],"count":0}
```

## Frontend Setup and Run

### Step 1: Open New Terminal

Keep the backend terminal running, open a **new terminal**.

### Step 2: Navigate to Frontend Directory

```bash
cd proctoring-system/frontend
```

### Step 3: Start Frontend Server

**Option A: Using Python (Recommended)**
```bash
# Python 3
python -m http.server 5500

# OR Python 2
python -m SimpleHTTPServer 5500
```

**Option B: Using Node.js**
```bash
# Install http-server globally (one time)
npm install -g http-server

# Run server
http-server -p 5500
```

**Option C: Using PHP**
```bash
php -S localhost:5500
```

**Option D: Using VS Code Live Server**
- Install "Live Server" extension in VS Code
- Right-click on `index.html`
- Select "Open with Live Server"

**Expected output:**
```
Serving HTTP on 0.0.0.0 port 5500 (http://0.0.0.0:5500/) ...
```

**Keep this terminal open too!** Frontend is now running.

## Access the Application

### Open Browser

Navigate to: **http://localhost:5500**

### Login Credentials

**Student Account:**
- User ID: `student123`
- Password: `pass123`
- Role: Student

**Admin Account:**
- User ID: `admin`
- Password: `admin123`
- Role: Admin

## Testing the System

### Test as Student

1. Login with student credentials
2. **Allow camera and microphone permissions** (important!)
3. Exam will start in fullscreen
4. Answer some questions
5. Try these to trigger violations:
   - Press `Alt+Tab` to switch tabs
   - Press `ESC` to exit fullscreen
   - Try to copy text (`Ctrl+C`)
6. Submit exam or wait for timer

### Test as Admin

1. Logout from student account
2. Login with admin credentials
3. View dashboard statistics
4. Click "Sessions" to see all exam sessions
5. Click "View" on a session to see:
   - Session details
   - Recording (if uploaded)
   - Activity timeline
   - Violation counts

## Verify Database Tables

After running the backend, Spring Boot will auto-create tables.

```bash
mysql -u root -p proctoring_db
```

```sql
-- Show all tables
SHOW TABLES;

-- Expected output:
-- +-------------------------+
-- | Tables_in_proctoring_db |
-- +-------------------------+
-- | event_logs              |
-- | exam_sessions           |
-- | recordings              |
-- +-------------------------+

-- View table structure
DESCRIBE exam_sessions;
DESCRIBE event_logs;
DESCRIBE recordings;

-- View data
SELECT * FROM exam_sessions;
SELECT * FROM event_logs;
SELECT * FROM recordings;

EXIT;
```

## Complete SQL Schema (Auto-created by Spring Boot)

### Table: exam_sessions
```sql
CREATE TABLE exam_sessions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    session_id VARCHAR(255) NOT NULL UNIQUE,
    user_id VARCHAR(255) NOT NULL,
    user_name VARCHAR(255) NOT NULL,
    exam_name VARCHAR(255) NOT NULL,
    start_time DATETIME NOT NULL,
    end_time DATETIME,
    duration VARCHAR(50),
    status VARCHAR(50) NOT NULL,
    warning_count INT DEFAULT 0,
    recording_path VARCHAR(500),
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_status (status),
    INDEX idx_session_id (session_id)
);
```

### Table: event_logs
```sql
CREATE TABLE event_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    session_id VARCHAR(255) NOT NULL,
    user_id VARCHAR(255) NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    event_message TEXT NOT NULL,
    timestamp DATETIME NOT NULL,
    created_at DATETIME NOT NULL,
    INDEX idx_session_id (session_id),
    INDEX idx_user_id (user_id),
    INDEX idx_event_type (event_type)
);
```

### Table: recordings
```sql
CREATE TABLE recordings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    session_id VARCHAR(255) NOT NULL,
    user_id VARCHAR(255) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size BIGINT,
    chunk_number INT,
    uploaded_at DATETIME NOT NULL,
    INDEX idx_session_id (session_id),
    INDEX idx_user_id (user_id)
);
```

## Useful SQL Queries

### View All Sessions
```sql
SELECT 
    session_id,
    user_name,
    exam_name,
    status,
    warning_count,
    start_time
FROM exam_sessions
ORDER BY start_time DESC;
```

### View Events for a Session
```sql
SELECT 
    event_type,
    event_message,
    timestamp
FROM event_logs
WHERE session_id = 'SESSION_student123_1234567890'
ORDER BY timestamp ASC;
```

### Count Violations by Type
```sql
SELECT 
    event_type,
    COUNT(*) as count
FROM event_logs
WHERE session_id = 'SESSION_student123_1234567890'
GROUP BY event_type;
```

### Find Flagged Sessions
```sql
SELECT 
    session_id,
    user_name,
    warning_count,
    status
FROM exam_sessions
WHERE status = 'flagged'
ORDER BY warning_count DESC;
```

### Get Session Statistics
```sql
SELECT 
    COUNT(*) as total_sessions,
    SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active,
    SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
    SUM(CASE WHEN status = 'flagged' THEN 1 ELSE 0 END) as flagged,
    SUM(warning_count) as total_warnings
FROM exam_sessions;
```

### View Recordings
```sql
SELECT 
    r.session_id,
    e.user_name,
    r.file_name,
    r.file_size,
    r.chunk_number,
    r.uploaded_at
FROM recordings r
JOIN exam_sessions e ON r.session_id = e.session_id
ORDER BY r.uploaded_at DESC;
```

## Troubleshooting

### Backend Issues

**Problem: Port 8080 already in use**
```bash
# Windows - Find and kill process
netstat -ano | findstr :8080
taskkill /PID <PID> /F

# Linux - Find and kill process
sudo lsof -i :8080
sudo kill -9 <PID>

# OR change port in application.properties
server.port=8081
```

**Problem: Database connection failed**
```bash
# Check MySQL is running
# Windows
services.msc  # Look for MySQL80

# Linux
sudo systemctl status mysql

# Test connection
mysql -u root -p
```

**Problem: Maven build fails**
```bash
# Clear Maven cache
mvn clean

# Update dependencies
mvn dependency:purge-local-repository

# Rebuild
mvn clean install -U
```

### Frontend Issues

**Problem: Port 5500 already in use**
```bash
# Use different port
python -m http.server 5501

# Update CORS in backend application.properties
cors.allowed.origins=http://localhost:5501
```

**Problem: Camera not working**
- Use Chrome or Firefox (best compatibility)
- Must use `localhost` or HTTPS (camera requires secure context)
- Check browser permissions (click lock icon in address bar)
- Try different browser

**Problem: API calls failing (CORS errors)**
- Verify backend is running on port 8080
- Check browser console (F12) for errors
- Verify CORS configuration in `CorsConfig.java`
- Make sure frontend URL is in allowed origins

### Database Issues

**Problem: Tables not created**
```sql
-- Check if database exists
SHOW DATABASES;

-- Use database
USE proctoring_db;

-- Check tables
SHOW TABLES;

-- If empty, check backend logs for errors
```

**Problem: Access denied**
```sql
-- Reset user password
ALTER USER 'root'@'localhost' IDENTIFIED BY 'newpassword';
FLUSH PRIVILEGES;

-- OR create new user
CREATE USER 'newuser'@'localhost' IDENTIFIED BY 'password';
GRANT ALL PRIVILEGES ON proctoring_db.* TO 'newuser'@'localhost';
FLUSH PRIVILEGES;
```

## Quick Commands Reference

### Start Everything
```bash
# Terminal 1 - Backend
cd proctoring-system/backend
mvn spring-boot:run

# Terminal 2 - Frontend
cd proctoring-system/frontend
python -m http.server 5500

# Terminal 3 - MySQL (optional)
mysql -u root -p proctoring_db
```

### Stop Everything
```bash
# Stop backend: Ctrl+C in backend terminal
# Stop frontend: Ctrl+C in frontend terminal
# Stop MySQL: EXIT in MySQL terminal
```

### Check Status
```bash
# Backend
curl http://localhost:8080/api/sessions/all

# Frontend
curl http://localhost:5500

# MySQL
mysql -u root -p -e "SELECT 1"
```

## Next Steps

1. ✅ Test student exam flow
2. ✅ Test admin panel
3. ✅ Check database records
4. ✅ Review recordings folder
5. 📖 Read DEPLOYMENT.md for production setup
6. 🔧 Customize questions in `frontend/js/exam.js`
7. 🔐 Implement real authentication
8. 🚀 Deploy to production server

## Support

If you encounter issues:
1. Check backend terminal for error logs
2. Check browser console (F12) for frontend errors
3. Verify MySQL is running and accessible
4. Ensure all ports are available (8080, 5500, 3306)
5. Check firewall settings

Happy coding! 🎉
