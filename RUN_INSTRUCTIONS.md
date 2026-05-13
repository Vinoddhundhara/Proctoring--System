# 🚀 How to Run - Complete Instructions

## 📋 Table of Contents
1. [Prerequisites](#prerequisites)
2. [Database Setup](#database-setup)
3. [Backend Setup](#backend-setup)
4. [Frontend Setup](#frontend-setup)
5. [Testing](#testing)
6. [SQL Queries](#sql-queries)
7. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Software

| Software | Version | Download Link |
|----------|---------|---------------|
| Java JDK | 17+ | https://www.oracle.com/java/technologies/downloads/ |
| Maven | 3.6+ | https://maven.apache.org/download.cgi |
| MySQL | 8.0+ | https://dev.mysql.com/downloads/installer/ |
| Python | 3.x | https://www.python.org/downloads/ |

### Verify Installation

```bash
# Check Java
java -version
# Expected: java version "17.x.x"

# Check Maven
mvn -version
# Expected: Apache Maven 3.x.x

# Check MySQL
mysql --version
# Expected: mysql Ver 8.0.x

# Check Python
python --version
# Expected: Python 3.x.x
```

---

## Database Setup

### Step 1: Start MySQL Service

**Windows:**
```bash
# Open Services (Win + R, type: services.msc)
# Find "MySQL80" and click Start
# OR use command:
net start MySQL80
```

**Linux:**
```bash
sudo systemctl start mysql
sudo systemctl status mysql
```

### Step 2: Login to MySQL

```bash
mysql -u root -p
```
Enter your MySQL root password.

### Step 3: Execute Database Setup

Copy and paste these commands one by one:

```sql
-- Create database
CREATE DATABASE proctoring_db;

-- Verify database created
SHOW DATABASES;

-- Use the database
USE proctoring_db;

-- Create application user (recommended)
CREATE USER 'proctoring_user'@'localhost' IDENTIFIED BY 'proctoring123';

-- Grant privileges
GRANT ALL PRIVILEGES ON proctoring_db.* TO 'proctoring_user'@'localhost';

-- Apply changes
FLUSH PRIVILEGES;

-- Verify user created
SELECT User, Host FROM mysql.user WHERE User = 'proctoring_user';

-- Exit MySQL
EXIT;
```

### Step 4: Test Database Connection

```bash
# Test with new user
mysql -u proctoring_user -p proctoring_db
# Password: proctoring123
```

```sql
-- Check current database
SELECT DATABASE();
-- Should show: proctoring_db

-- Exit
EXIT;
```

✅ **Database setup complete!**

---

## Backend Setup

### Step 1: Navigate to Backend Directory

```bash
cd proctoring-system/backend
```

### Step 2: Configure Database Connection

Open `src/main/resources/application.properties`

**If using root user:**
```properties
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_ROOT_PASSWORD
```

**If using proctoring_user:**
```properties
spring.datasource.username=proctoring_user
spring.datasource.password=proctoring123
```

### Step 3: Build the Project

```bash
# Clean and build
mvn clean install

# If tests fail, skip them
mvn clean install -DskipTests
```

**Expected Output:**
```
[INFO] ------------------------------------------------------------------------
[INFO] BUILD SUCCESS
[INFO] ------------------------------------------------------------------------
[INFO] Total time:  30.456 s
[INFO] Finished at: 2024-XX-XX XX:XX:XX
[INFO] ------------------------------------------------------------------------
```

### Step 4: Run the Backend

```bash
mvn spring-boot:run
```

**Expected Output:**
```
  .   ____          _            __ _ _
 /\\ / ___'_ __ _ _(_)_ __  __ _ \ \ \ \
( ( )\___ | '_ | '_| | '_ \/ _` | \ \ \ \
 \\/  ___)| |_)| | | | | || (_| |  ) ) ) )
  '  |____| .__|_| |_|_| |_\__, | / / / /
 =========|_|==============|___/=/_/_/_/
 :: Spring Boot ::                (v3.2.0)

===========================================
Proctoring System Backend Started
Server running on: http://localhost:8080
===========================================
```

### Step 5: Verify Backend is Running

**Open a NEW terminal** (keep backend running) and test:

```bash
# Test API
curl http://localhost:8080/api/sessions/all
```

**Expected Response:**
```json
{"success":true,"sessions":[],"count":0}
```

✅ **Backend is running!**

**⚠️ IMPORTANT: Keep this terminal open! Backend must stay running.**

---

## Frontend Setup

### Step 1: Open NEW Terminal

Keep the backend terminal running. Open a **new terminal window**.

### Step 2: Navigate to Frontend Directory

```bash
cd proctoring-system/frontend
```

### Step 3: Start Frontend Server

**Option A: Using Python (Recommended)**
```bash
python -m http.server 5500
```

**Option B: Using Node.js**
```bash
npx http-server -p 5500
```

**Option C: Using PHP**
```bash
php -S localhost:5500
```

**Expected Output:**
```
Serving HTTP on 0.0.0.0 port 5500 (http://0.0.0.0:5500/) ...
```

✅ **Frontend is running!**

**⚠️ IMPORTANT: Keep this terminal open too!**

---

## Testing

### Access the Application

Open your browser and go to:
```
http://localhost:5500
```

### Test as Student

1. **Login Page:**
   - User ID: `student123`
   - Password: `pass123`
   - Role: `Student`
   - Click "Sign In"

2. **Camera Permission:**
   - Browser will ask for camera/microphone permission
   - Click "Allow" (required for exam)

3. **Exam Interface:**
   - You'll see:
     - ✅ Webcam feed (top right)
     - ✅ Timer (top center)
     - ✅ Questions (main area)
     - ✅ Activity log (right sidebar)

4. **Test Monitoring Features:**

   **Tab Switch Detection:**
   - Press `Alt + Tab` (Windows) or `Cmd + Tab` (Mac)
   - You'll see a warning overlay
   - Event logged in activity log

   **Fullscreen Exit:**
   - Press `ESC` key
   - Warning overlay appears
   - Event logged

   **Copy Prevention:**
   - Try to select and copy text (`Ctrl + C`)
   - Copy is blocked
   - Event logged

   **Answer Questions:**
   - Click on any option to select
   - Use "Next" and "Previous" buttons
   - Answer at least 2-3 questions

5. **Submit Exam:**
   - Click "Submit Exam" button
   - Confirm submission
   - You'll be redirected to login page

### Test as Admin

1. **Login Page:**
   - User ID: `admin`
   - Password: `admin123`
   - Role: `Admin`
   - Click "Sign In"

2. **Dashboard:**
   - You'll see statistics:
     - Total Sessions
     - Active Sessions
     - Flagged Sessions
     - Total Violations
   - Recent sessions table

3. **View Session Details:**
   - Click "View" button on any session
   - You'll see:
     - Session information
     - Monitoring summary
     - Recording player (if available)
     - Activity timeline with all events

4. **Navigate:**
   - Click "Sessions" in left sidebar
   - Filter by status (All/Active/Completed/Flagged)
   - View all exam sessions

---

## SQL Queries

### Check Database Tables

```bash
mysql -u proctoring_user -p proctoring_db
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
```

### View Session Data

```sql
-- View all sessions
SELECT * FROM exam_sessions;

-- View session details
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

### View Events

```sql
-- View all events
SELECT * FROM event_logs ORDER BY timestamp DESC LIMIT 20;

-- View events for specific session (replace SESSION_ID)
SELECT 
    event_type,
    event_message,
    timestamp
FROM event_logs
WHERE session_id = 'SESSION_student123_XXXXX'
ORDER BY timestamp ASC;
```

### View Statistics

```sql
-- Overall statistics
SELECT 
    COUNT(*) as total_sessions,
    SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active,
    SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
    SUM(CASE WHEN status = 'flagged' THEN 1 ELSE 0 END) as flagged,
    SUM(warning_count) as total_warnings
FROM exam_sessions;
```

### Count Violations by Type

```sql
SELECT 
    event_type,
    COUNT(*) as count
FROM event_logs
WHERE event_type IN ('TAB_SWITCH', 'FULLSCREEN_EXIT', 'CAMERA_DISCONNECT', 'COPY_ATTEMPT')
GROUP BY event_type
ORDER BY count DESC;
```

### More Queries

See `database/sample_queries.sql` for 50+ useful queries!

---

## Troubleshooting

### Backend Issues

#### Problem: Port 8080 already in use

**Windows:**
```bash
# Find process using port 8080
netstat -ano | findstr :8080

# Kill the process (replace PID)
taskkill /PID <PID> /F
```

**Linux:**
```bash
# Find process
sudo lsof -i :8080

# Kill process
sudo kill -9 <PID>
```

**OR change port:**
Edit `application.properties`:
```properties
server.port=8081
```

#### Problem: Database connection failed

```bash
# Check MySQL is running
# Windows
net start MySQL80

# Linux
sudo systemctl status mysql
sudo systemctl start mysql

# Test connection
mysql -u proctoring_user -p
```

#### Problem: Maven build fails

```bash
# Clear Maven cache
mvn clean

# Force update dependencies
mvn clean install -U

# Skip tests
mvn clean install -DskipTests
```

### Frontend Issues

#### Problem: Port 5500 already in use

```bash
# Use different port
python -m http.server 5501

# Update CORS in backend application.properties
cors.allowed.origins=http://localhost:5501
```

#### Problem: Camera not working

- ✅ Use Chrome or Firefox (best support)
- ✅ Must use `localhost` (camera requires secure context)
- ✅ Check browser permissions (click lock icon in address bar)
- ✅ Allow camera/microphone when prompted
- ✅ Try incognito/private mode
- ✅ Restart browser

#### Problem: API calls failing (CORS errors)

1. Check backend is running: `curl http://localhost:8080/api/sessions/all`
2. Open browser console (F12) and check errors
3. Verify CORS configuration in `application.properties`
4. Make sure frontend URL is in allowed origins

### Database Issues

#### Problem: Tables not created

```sql
-- Check database
USE proctoring_db;
SHOW TABLES;

-- If empty, check backend logs for errors
-- Tables are auto-created by Spring Boot on first run
```

#### Problem: Access denied for user

```sql
-- Reset password
ALTER USER 'proctoring_user'@'localhost' IDENTIFIED BY 'newpassword';
FLUSH PRIVILEGES;

-- Update application.properties with new password
```

#### Problem: Can't connect to MySQL

```bash
# Check MySQL is running
# Windows
services.msc  # Look for MySQL80

# Linux
sudo systemctl status mysql

# Check MySQL port
netstat -an | findstr 3306  # Windows
netstat -an | grep 3306     # Linux
```

---

## Quick Reference

### Start Everything

```bash
# Terminal 1 - MySQL (if not running as service)
mysql.server start  # Mac
sudo systemctl start mysql  # Linux

# Terminal 2 - Backend
cd proctoring-system/backend
mvn spring-boot:run

# Terminal 3 - Frontend
cd proctoring-system/frontend
python -m http.server 5500
```

### Stop Everything

```bash
# Stop backend: Ctrl + C in backend terminal
# Stop frontend: Ctrl + C in frontend terminal
# Stop MySQL: EXIT in MySQL terminal
```

### URLs

- **Frontend:** http://localhost:5500
- **Backend API:** http://localhost:8080/api
- **MySQL:** localhost:3306

### Credentials

**Student:**
- User ID: `student123`
- Password: `pass123`

**Admin:**
- User ID: `admin`
- Password: `admin123`

**Database:**
- User: `proctoring_user`
- Password: `proctoring123`
- Database: `proctoring_db`

---

## Next Steps

1. ✅ Test all monitoring features
2. ✅ Check database records
3. ✅ Review admin panel
4. ✅ Customize questions in `frontend/js/exam.js`
5. 📖 Read `DEPLOYMENT.md` for production setup
6. 🔐 Implement real authentication
7. 🎨 Customize UI colors/branding
8. 🚀 Deploy to production server

---

## Support

If you encounter any issues:

1. Check backend terminal for error logs
2. Check browser console (F12) for frontend errors
3. Verify MySQL is running and accessible
4. Ensure all ports are available (8080, 5500, 3306)
5. Review this troubleshooting guide
6. Check `database/sample_queries.sql` for SQL help

---

## File Structure

```
proctoring-system/
├── frontend/
│   ├── index.html          # Login page
│   ├── exam.html           # Exam interface
│   ├── admin.html          # Admin panel
│   ├── css/style.css       # All styles
│   └── js/
│       ├── auth.js         # Authentication
│       ├── exam.js         # Exam logic
│       └── admin.js        # Admin logic
├── backend/
│   ├── src/main/java/com/proctoring/
│   │   ├── ProctoringSystemApplication.java
│   │   ├── model/          # Database entities
│   │   ├── repository/     # Data access
│   │   ├── service/        # Business logic
│   │   ├── controller/     # REST APIs
│   │   ├── dto/            # Data transfer objects
│   │   └── config/         # Configuration
│   ├── src/main/resources/
│   │   └── application.properties
│   └── pom.xml
├── database/
│   ├── schema.sql          # Database schema
│   └── sample_queries.sql  # Useful queries
├── README.md               # Full documentation
├── QUICKSTART.md           # 5-minute guide
├── SETUP_GUIDE.md          # Detailed setup
├── DEPLOYMENT.md           # Production deployment
└── RUN_INSTRUCTIONS.md     # This file
```

---

**Happy Testing! 🎉**
