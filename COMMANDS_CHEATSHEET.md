# 📋 Commands Cheatsheet - Quick Reference

## 🗄️ MySQL Commands

### Start MySQL
```bash
# Windows
net start MySQL80

# Linux
sudo systemctl start mysql
sudo systemctl status mysql
```

### Login to MySQL
```bash
# As root
mysql -u root -p

# As proctoring_user
mysql -u proctoring_user -p proctoring_db
```

### Database Setup (Copy-Paste All)
```sql
CREATE DATABASE proctoring_db;
USE proctoring_db;
CREATE USER 'proctoring_user'@'localhost' IDENTIFIED BY 'proctoring123';
GRANT ALL PRIVILEGES ON proctoring_db.* TO 'proctoring_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### View Data
```sql
-- Show tables
SHOW TABLES;

-- View all sessions
SELECT * FROM exam_sessions;

-- View all events
SELECT * FROM event_logs ORDER BY timestamp DESC LIMIT 20;

-- View statistics
SELECT 
    COUNT(*) as total_sessions,
    SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active,
    SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
    SUM(warning_count) as total_warnings
FROM exam_sessions;

-- Exit
EXIT;
```

---

## 🔧 Backend Commands

### Navigate to Backend
```bash
cd proctoring-system/backend
```

### Build Project
```bash
# Full build
mvn clean install

# Skip tests
mvn clean install -DskipTests

# Clean only
mvn clean
```

### Run Backend
```bash
# Using Maven
mvn spring-boot:run

# Using JAR
java -jar target/proctoring-system-1.0.0.jar
```

### Test Backend
```bash
# Test API
curl http://localhost:8080/api/sessions/all

# Expected response
{"success":true,"sessions":[],"count":0}
```

---

## 🌐 Frontend Commands

### Navigate to Frontend
```bash
cd proctoring-system/frontend
```

### Start Frontend Server

**Python:**
```bash
python -m http.server 5500
```

**Node.js:**
```bash
npx http-server -p 5500
```

**PHP:**
```bash
php -S localhost:5500
```

### Test Frontend
```bash
# Open browser
http://localhost:5500
```

---

## 🔍 Troubleshooting Commands

### Check Ports

**Windows:**
```bash
# Check port 8080
netstat -ano | findstr :8080

# Check port 5500
netstat -ano | findstr :5500

# Check port 3306
netstat -ano | findstr :3306

# Kill process
taskkill /PID <PID> /F
```

**Linux:**
```bash
# Check port 8080
sudo lsof -i :8080

# Check port 5500
sudo lsof -i :5500

# Check port 3306
sudo lsof -i :3306

# Kill process
sudo kill -9 <PID>
```

### Check Services

**Windows:**
```bash
# Open services
services.msc

# Check MySQL service
sc query MySQL80
```

**Linux:**
```bash
# Check MySQL
sudo systemctl status mysql

# Check Java
java -version

# Check Maven
mvn -version
```

---

## 📦 Installation Commands

### Java 17

**Windows:**
```
Download from: https://www.oracle.com/java/technologies/downloads/
Install and verify: java -version
```

**Linux:**
```bash
sudo apt update
sudo apt install openjdk-17-jdk -y
java -version
```

### Maven

**Windows:**
```
Download from: https://maven.apache.org/download.cgi
Extract and add to PATH
Verify: mvn -version
```

**Linux:**
```bash
sudo apt install maven -y
mvn -version
```

### MySQL

**Windows:**
```
Download from: https://dev.mysql.com/downloads/installer/
Install MySQL Server 8.0
```

**Linux:**
```bash
sudo apt update
sudo apt install mysql-server -y
sudo systemctl start mysql
sudo systemctl enable mysql
```

---

## 🚀 Quick Start (Copy-Paste)

### Terminal 1 - Database
```bash
mysql -u root -p
```
```sql
CREATE DATABASE proctoring_db;
CREATE USER 'proctoring_user'@'localhost' IDENTIFIED BY 'proctoring123';
GRANT ALL PRIVILEGES ON proctoring_db.* TO 'proctoring_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### Terminal 2 - Backend
```bash
cd proctoring-system/backend
mvn clean install -DskipTests
mvn spring-boot:run
```

### Terminal 3 - Frontend
```bash
cd proctoring-system/frontend
python -m http.server 5500
```

### Browser
```
http://localhost:5500
```

---

## 🔐 Login Credentials

### Student
```
User ID: student123
Password: pass123
Role: Student
```

### Admin
```
User ID: admin
Password: admin123
Role: Admin
```

### Database
```
User: proctoring_user
Password: proctoring123
Database: proctoring_db
```

---

## 📊 Useful SQL Queries

### View Sessions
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

### View Events for Session
```sql
SELECT 
    event_type,
    event_message,
    timestamp
FROM event_logs
WHERE session_id = 'YOUR_SESSION_ID'
ORDER BY timestamp ASC;
```

### Count Violations
```sql
SELECT 
    event_type,
    COUNT(*) as count
FROM event_logs
WHERE event_type IN ('TAB_SWITCH', 'FULLSCREEN_EXIT', 'CAMERA_DISCONNECT', 'COPY_ATTEMPT')
GROUP BY event_type
ORDER BY count DESC;
```

### Get Statistics
```sql
SELECT 
    COUNT(*) as total_sessions,
    SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active,
    SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
    SUM(CASE WHEN status = 'flagged' THEN 1 ELSE 0 END) as flagged,
    SUM(warning_count) as total_warnings
FROM exam_sessions;
```

### Find Flagged Sessions
```sql
SELECT 
    session_id,
    user_name,
    warning_count,
    status
FROM exam_sessions
WHERE status = 'flagged' OR warning_count >= 3
ORDER BY warning_count DESC;
```

### Delete All Data (Reset)
```sql
DELETE FROM recordings;
DELETE FROM event_logs;
DELETE FROM exam_sessions;
```

---

## 🔄 Git Commands

### Initialize Git
```bash
cd proctoring-system
git init
git add .
git commit -m "Initial commit"
```

### Push to GitHub
```bash
git remote add origin https://github.com/yourusername/proctoring-system.git
git branch -M main
git push -u origin main
```

---

## 📁 File Locations

### Configuration
```
Backend Config: backend/src/main/resources/application.properties
Frontend API: frontend/js/auth.js (line 2)
Database Schema: database/schema.sql
Sample Queries: database/sample_queries.sql
```

### Logs
```
Backend Logs: Terminal where mvn spring-boot:run is running
Frontend Logs: Browser Console (F12)
MySQL Logs: /var/log/mysql/error.log (Linux)
```

### Recordings
```
Storage Path: ./recordings/
File Format: .webm
Naming: {sessionId}_chunk_{number}_{timestamp}.webm
```

---

## 🌐 URLs

```
Frontend:        http://localhost:5500
Backend API:     http://localhost:8080/api
MySQL:           localhost:3306
```

### API Endpoints
```
Sessions:        http://localhost:8080/api/sessions/all
Events:          http://localhost:8080/api/events/all
Recordings:      http://localhost:8080/api/recording/session/{id}
```

---

## 🛑 Stop Everything

```bash
# Stop Backend: Ctrl + C in backend terminal
# Stop Frontend: Ctrl + C in frontend terminal
# Stop MySQL: EXIT in MySQL terminal

# Or kill processes
# Windows
taskkill /F /IM java.exe
taskkill /F /IM python.exe

# Linux
pkill -f spring-boot
pkill -f http.server
```

---

## 🔧 Configuration Changes

### Change Backend Port
Edit `application.properties`:
```properties
server.port=8081
```

### Change Frontend Port
```bash
python -m http.server 5501
```

Update CORS in `application.properties`:
```properties
cors.allowed.origins=http://localhost:5501
```

### Change Database Password
```sql
ALTER USER 'proctoring_user'@'localhost' IDENTIFIED BY 'newpassword';
FLUSH PRIVILEGES;
```

Update `application.properties`:
```properties
spring.datasource.password=newpassword
```

### Change Recording Path
Edit `application.properties`:
```properties
recording.storage.path=/path/to/recordings
```

---

## 📝 Testing Commands

### Test Student Flow
```
1. Open http://localhost:5500
2. Login: student123 / pass123
3. Allow camera permissions
4. Answer questions
5. Try violations:
   - Alt+Tab (tab switch)
   - ESC (fullscreen exit)
   - Ctrl+C (copy attempt)
6. Submit exam
```

### Test Admin Flow
```
1. Open http://localhost:5500
2. Login: admin / admin123
3. View dashboard
4. Click "Sessions"
5. Click "View" on a session
6. Review recordings and events
```

### Test API
```bash
# Get all sessions
curl http://localhost:8080/api/sessions/all

# Get all events
curl http://localhost:8080/api/events/all

# Create session (POST)
curl -X POST http://localhost:8080/api/sessions/create \
  -H "Content-Type: application/json" \
  -d '{"sessionId":"TEST_001","userId":"test","userName":"Test User","examName":"Test Exam"}'
```

---

## 🐛 Debug Commands

### Check Java Process
```bash
# Windows
tasklist | findstr java

# Linux
ps aux | grep java
```

### Check MySQL Connection
```bash
mysql -u proctoring_user -p -e "SELECT 1"
```

### Check File Permissions
```bash
# Linux
ls -la recordings/
chmod 755 recordings/
```

### View Backend Logs
```bash
# If running as service
sudo journalctl -u proctoring -f

# If running with Maven
# Check terminal output
```

### Clear Maven Cache
```bash
mvn dependency:purge-local-repository
mvn clean install -U
```

---

## 📚 Documentation Files

```
README.md              - Full documentation
QUICKSTART.md          - 5-minute setup
SETUP_GUIDE.md         - Detailed setup
RUN_INSTRUCTIONS.md    - How to run
DEPLOYMENT.md          - Production deployment
PROJECT_SUMMARY.md     - Project overview
COMMANDS_CHEATSHEET.md - This file
database/schema.sql    - Database schema
database/sample_queries.sql - SQL queries
```

---

## 🎯 Common Tasks

### Add New Question
Edit `frontend/js/exam.js`:
```javascript
const questions = [
  // ... existing questions
  {
    id: 11,
    text: "Your new question?",
    options: ["A", "B", "C", "D"],
    answer: null
  }
];
```

### Change Exam Duration
Edit `frontend/js/exam.js`:
```javascript
let examDuration = 60 * 60; // 60 minutes
```

### Change Warning Limit
Edit `frontend/js/exam.js`:
```javascript
if (warningCount >= 5) { // Changed from 3 to 5
  submitExam(true);
}
```

### Backup Database
```bash
mysqldump -u proctoring_user -p proctoring_db > backup.sql
```

### Restore Database
```bash
mysql -u proctoring_user -p proctoring_db < backup.sql
```

---

## 🚀 Deployment Commands

### Build JAR
```bash
cd backend
mvn clean package -DskipTests
```

### Upload to Server
```bash
scp target/proctoring-system-1.0.0.jar user@server:/opt/proctoring/
```

### Run on Server
```bash
ssh user@server
cd /opt/proctoring
nohup java -jar proctoring-system-1.0.0.jar > app.log 2>&1 &
```

### Create Systemd Service
```bash
sudo nano /etc/systemd/system/proctoring.service
```
```ini
[Unit]
Description=Proctoring System
After=network.target

[Service]
Type=simple
User=ubuntu
WorkingDirectory=/opt/proctoring
ExecStart=/usr/bin/java -jar proctoring-system-1.0.0.jar
Restart=on-failure

[Install]
WantedBy=multi-user.target
```
```bash
sudo systemctl enable proctoring
sudo systemctl start proctoring
sudo systemctl status proctoring
```

---

**Keep this file handy for quick reference! 📌**
