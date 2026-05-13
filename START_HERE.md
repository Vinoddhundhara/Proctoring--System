# 🎯 START HERE - Complete Guide

## ⚡ Quick Overview

This is an **Online Exam Proctoring System** that:
- Records students via webcam during exams
- Detects violations (tab switches, fullscreen exits, copy attempts)
- Logs all events to database
- Provides admin panel to review sessions

**Technology:** Frontend (HTML/CSS/JS) + Backend (Spring Boot) + Database (MySQL)

---

## 📖 Step-by-Step Instructions

### STEP 1: Install Prerequisites (One-Time Setup)

#### 1.1 Install Java 17
- **Windows:** Download from https://www.oracle.com/java/technologies/downloads/
- **Linux:** `sudo apt install openjdk-17-jdk -y`
- **Verify:** `java -version` (should show version 17.x.x)

#### 1.2 Install Maven
- **Windows:** Download from https://maven.apache.org/download.cgi
- **Linux:** `sudo apt install maven -y`
- **Verify:** `mvn -version`

#### 1.3 Install MySQL
- **Windows:** Download from https://dev.mysql.com/downloads/installer/
- **Linux:** `sudo apt install mysql-server -y`
- **Verify:** `mysql --version`

#### 1.4 Install Python (for frontend server)
- **Windows:** Download from https://www.python.org/downloads/
- **Linux:** Usually pre-installed
- **Verify:** `python --version`

---

### STEP 2: Setup Database

#### 2.1 Start MySQL
```bash
# Windows
net start MySQL80

# Linux
sudo systemctl start mysql
```

#### 2.2 Login to MySQL
```bash
mysql -u root -p
```
Enter your MySQL root password.

#### 2.3 Create Database and User
Copy-paste these commands:
```sql
CREATE DATABASE proctoring_db;
CREATE USER 'proctoring_user'@'localhost' IDENTIFIED BY 'proctoring123';
GRANT ALL PRIVILEGES ON proctoring_db.* TO 'proctoring_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

✅ **Database is ready!**

---

### STEP 3: Configure Backend

#### 3.1 Open Configuration File
Navigate to: `proctoring-system/backend/src/main/resources/application.properties`

#### 3.2 Update Database Password
Find these lines:
```properties
spring.datasource.username=proctoring_user
spring.datasource.password=proctoring123
```

If you used a different password, update it here.

✅ **Backend configured!**

---

### STEP 4: Run Backend

#### 4.1 Open Terminal/Command Prompt

#### 4.2 Navigate to Backend
```bash
cd proctoring-system/backend
```

#### 4.3 Build Project
```bash
mvn clean install -DskipTests
```
Wait for "BUILD SUCCESS" message (takes 30-60 seconds).

#### 4.4 Run Backend
```bash
mvn spring-boot:run
```

**Expected Output:**
```
===========================================
Proctoring System Backend Started
Server running on: http://localhost:8080
===========================================
```

✅ **Backend is running!**

**⚠️ IMPORTANT: Keep this terminal open!**

---

### STEP 5: Run Frontend

#### 5.1 Open NEW Terminal
Keep the backend terminal running. Open a **new terminal window**.

#### 5.2 Navigate to Frontend
```bash
cd proctoring-system/frontend
```

#### 5.3 Start Frontend Server
```bash
python -m http.server 5500
```

**Expected Output:**
```
Serving HTTP on 0.0.0.0 port 5500 (http://0.0.0.0:5500/) ...
```

✅ **Frontend is running!**

**⚠️ IMPORTANT: Keep this terminal open too!**

---

### STEP 6: Test the System

#### 6.1 Open Browser
Go to: **http://localhost:5500**

You should see the login page.

#### 6.2 Test as Student

**Login:**
- User ID: `student123`
- Password: `pass123`
- Role: `Student`
- Click "Sign In"

**Allow Permissions:**
- Browser will ask for camera/microphone access
- Click "Allow" (required!)

**Take Exam:**
- You'll see 10 multiple choice questions
- Webcam feed on the right
- Timer at the top
- Activity log on the right

**Test Violations:**
1. Press `Alt+Tab` to switch tabs → Warning appears
2. Press `ESC` to exit fullscreen → Warning appears
3. Try to copy text (`Ctrl+C`) → Blocked and logged

**Submit:**
- Click "Submit Exam" button
- Or wait for timer to expire

#### 6.3 Test as Admin

**Logout:**
- You'll be redirected to login page

**Login:**
- User ID: `admin`
- Password: `admin123`
- Role: `Admin`
- Click "Sign In"

**View Dashboard:**
- See statistics (total sessions, warnings, etc.)
- See recent sessions table

**View Session Details:**
- Click "View" button on any session
- See:
  - Session information
  - Monitoring summary
  - Recording player
  - Activity timeline

✅ **System is working!**

---

### STEP 7: Check Database

#### 7.1 Open MySQL
```bash
mysql -u proctoring_user -p proctoring_db
```
Password: `proctoring123`

#### 7.2 View Tables
```sql
SHOW TABLES;
```

You should see:
- `exam_sessions`
- `event_logs`
- `recordings`

#### 7.3 View Data
```sql
-- View sessions
SELECT * FROM exam_sessions;

-- View events
SELECT * FROM event_logs ORDER BY timestamp DESC LIMIT 10;

-- View statistics
SELECT 
    COUNT(*) as total_sessions,
    SUM(warning_count) as total_warnings
FROM exam_sessions;

-- Exit
EXIT;
```

✅ **Database has data!**

---

## 🎉 Success! System is Running

You now have:
- ✅ Backend running on port 8080
- ✅ Frontend running on port 5500
- ✅ Database with tables and data
- ✅ Student exam interface working
- ✅ Admin panel working
- ✅ Monitoring features active

---

## 📚 What to Read Next

### For Understanding the Project:
1. **PROJECT_SUMMARY.md** - Overview of architecture and features
2. **README.md** - Complete documentation

### For Running Again:
1. **COMMANDS_CHEATSHEET.md** - Quick command reference
2. **RUN_INSTRUCTIONS.md** - Detailed run instructions

### For Deployment:
1. **DEPLOYMENT.md** - Production deployment guide

### For SQL:
1. **database/schema.sql** - Database structure
2. **database/sample_queries.sql** - 50+ useful queries

---

## 🛑 How to Stop

### Stop Backend
- Go to backend terminal
- Press `Ctrl + C`

### Stop Frontend
- Go to frontend terminal
- Press `Ctrl + C`

### Stop MySQL (Optional)
```bash
# Windows
net stop MySQL80

# Linux
sudo systemctl stop mysql
```

---

## 🔄 How to Run Again

### Next Time You Want to Run:

**Terminal 1 - Backend:**
```bash
cd proctoring-system/backend
mvn spring-boot:run
```

**Terminal 2 - Frontend:**
```bash
cd proctoring-system/frontend
python -m http.server 5500
```

**Browser:**
```
http://localhost:5500
```

That's it! No need to setup database again.

---

## ❓ Common Issues

### Issue 1: "Port 8080 already in use"
**Solution:**
```bash
# Windows
netstat -ano | findstr :8080
taskkill /PID <PID> /F

# Linux
sudo lsof -i :8080
sudo kill -9 <PID>
```

### Issue 2: "Database connection failed"
**Solution:**
```bash
# Check MySQL is running
# Windows: services.msc → MySQL80 → Start
# Linux: sudo systemctl start mysql

# Test connection
mysql -u proctoring_user -p
```

### Issue 3: "Camera not working"
**Solution:**
- Use Chrome or Firefox
- Must use `localhost` (not 127.0.0.1)
- Click "Allow" when browser asks for permissions
- Check browser settings → Privacy → Camera

### Issue 4: "Maven build fails"
**Solution:**
```bash
mvn clean
mvn clean install -U -DskipTests
```

### Issue 5: "Frontend can't connect to backend"
**Solution:**
- Verify backend is running: `curl http://localhost:8080/api/sessions/all`
- Check browser console (F12) for errors
- Make sure you're using `localhost:5500` not `127.0.0.1:5500`

---

## 📞 Need Help?

### Check These Files:
1. **RUN_INSTRUCTIONS.md** - Detailed troubleshooting
2. **COMMANDS_CHEATSHEET.md** - All commands in one place
3. **SETUP_GUIDE.md** - Step-by-step setup

### Check Logs:
- **Backend logs:** Terminal where `mvn spring-boot:run` is running
- **Frontend logs:** Browser console (press F12)
- **MySQL logs:** Check MySQL error log

### Common Commands:
```bash
# Check if backend is running
curl http://localhost:8080/api/sessions/all

# Check if frontend is accessible
curl http://localhost:5500

# Check MySQL
mysql -u proctoring_user -p -e "SELECT 1"
```

---

## 🎯 Project Structure

```
proctoring-system/
├── frontend/              # Student & Admin UI
│   ├── index.html         # Login page
│   ├── exam.html          # Exam interface
│   ├── admin.html         # Admin panel
│   ├── css/style.css      # Styles
│   └── js/                # JavaScript logic
│
├── backend/               # Spring Boot API
│   ├── src/main/java/     # Java code
│   ├── src/main/resources/# Configuration
│   └── pom.xml            # Dependencies
│
├── database/              # SQL scripts
│   ├── schema.sql         # Database structure
│   └── sample_queries.sql # Useful queries
│
└── Documentation files    # Guides and docs
```

---

## 🚀 Quick Commands Reference

### Start Everything:
```bash
# Terminal 1
cd proctoring-system/backend
mvn spring-boot:run

# Terminal 2
cd proctoring-system/frontend
python -m http.server 5500

# Browser
http://localhost:5500
```

### Login Credentials:
```
Student: student123 / pass123
Admin: admin / admin123
Database: proctoring_user / proctoring123
```

### Check Status:
```bash
# Backend
curl http://localhost:8080/api/sessions/all

# Database
mysql -u proctoring_user -p proctoring_db
```

---

## ✨ Features to Test

### Student Side:
- ✅ Webcam recording
- ✅ Tab switch detection (Alt+Tab)
- ✅ Fullscreen exit (ESC key)
- ✅ Copy prevention (Ctrl+C)
- ✅ Timer countdown
- ✅ Warning system (3 strikes)
- ✅ Auto-submit

### Admin Side:
- ✅ Dashboard statistics
- ✅ Session list
- ✅ Session details
- ✅ Recording playback
- ✅ Activity timeline
- ✅ Violation tracking

---

## 🎓 What You'll Learn

By exploring this project:
- Frontend: Browser APIs, Event handling, Async/await
- Backend: Spring Boot, REST APIs, JPA
- Database: MySQL, Schema design, Queries
- Full Stack: Frontend-backend communication
- Deployment: Production setup

---

## 📝 Customization

### Change Questions:
Edit `frontend/js/exam.js` → `questions` array

### Change Timer:
Edit `frontend/js/exam.js` → `examDuration` variable

### Change Colors:
Edit `frontend/css/style.css` → color variables

### Change Database:
Edit `backend/src/main/resources/application.properties`

---

## 🎉 You're All Set!

The system is now running and ready to use. Explore the features, check the database, and review the documentation files to learn more.

**Happy Testing! 🚀**

---

**Questions? Check the documentation files or review the troubleshooting section above.**
