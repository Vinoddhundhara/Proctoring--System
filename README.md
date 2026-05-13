# Online Proctoring System

A rule-based online exam proctoring system with real-time monitoring, webcam recording, and event logging.

## Architecture

```
Frontend (HTML/CSS/JS)
    ↓
Camera + Microphone Access
    ↓
Browser Monitoring Logic
    ↓
Spring Boot Backend APIs
    ↓
MySQL Database + File Storage
    ↓
Admin Review Panel
```

## Features

### Student Exam Portal
- **Webcam & Audio Recording**: Continuous recording during exam
- **Tab Switch Detection**: Monitors when student switches tabs
- **Fullscreen Monitoring**: Detects fullscreen exits
- **Copy/Paste Prevention**: Blocks copy-paste operations
- **Keyboard Shortcut Blocking**: Prevents common shortcuts
- **Camera Disconnect Detection**: Alerts when camera feed is interrupted
- **Warning System**: 3-strike system with automatic submission
- **Timer**: Countdown timer with auto-submit on timeout

### Admin Panel
- **Dashboard**: Overview of all sessions with statistics
- **Session Management**: View all exam sessions with filtering
- **Recording Playback**: Review recorded exam sessions
- **Activity Timeline**: Detailed event logs for each session
- **Violation Tracking**: Count and categorize suspicious activities

### Backend APIs
- **Session Management**: Create, update, and end exam sessions
- **Event Logging**: Log all monitoring events with timestamps
- **Recording Upload**: Handle chunked video uploads
- **Data Retrieval**: APIs for admin panel data

## Tech Stack

### Frontend
- HTML5
- CSS3 (Modern dark theme)
- Vanilla JavaScript
- MediaRecorder API
- Browser APIs (Fullscreen, Visibility, etc.)

### Backend
- Spring Boot 3.2.0
- Java 17
- Spring Data JPA
- MySQL Database
- Embedded Tomcat
- Maven

## Project Structure

```
proctoring-system/
├── frontend/
│   ├── index.html          # Login page
│   ├── exam.html           # Exam interface
│   ├── admin.html          # Admin panel
│   ├── css/
│   │   └── style.css       # All styles
│   └── js/
│       ├── auth.js         # Authentication logic
│       ├── exam.js         # Exam monitoring logic
│       └── admin.js        # Admin panel logic
└── backend/
    ├── src/main/java/com/proctoring/
    │   ├── ProctoringSystemApplication.java
    │   ├── model/
    │   │   ├── ExamSession.java
    │   │   ├── Recording.java
    │   │   └── EventLog.java
    │   ├── repository/
    │   │   ├── ExamSessionRepository.java
    │   │   ├── RecordingRepository.java
    │   │   └── EventLogRepository.java
    │   ├── service/
    │   │   ├── ExamSessionService.java
    │   │   ├── RecordingService.java
    │   │   └── EventLogService.java
    │   ├── controller/
    │   │   ├── SessionController.java
    │   │   ├── EventLogController.java
    │   │   └── RecordingController.java
    │   ├── dto/
    │   │   ├── EventLogRequest.java
    │   │   └── SessionResponse.java
    │   └── config/
    │       └── CorsConfig.java
    ├── src/main/resources/
    │   └── application.properties
    └── pom.xml
```

## Setup Instructions

### Prerequisites
- Java 17 or higher
- Maven 3.6+
- MySQL 8.0+
- Modern web browser (Chrome, Firefox, Edge)

### Database Setup

1. Install MySQL and start the service

2. Create database (or let Spring Boot create it automatically):
```sql
CREATE DATABASE proctoring_db;
```

3. Update database credentials in `backend/src/main/resources/application.properties`:
```properties
spring.datasource.username=your_username
spring.datasource.password=your_password
```

### Backend Setup

1. Navigate to backend directory:
```bash
cd proctoring-system/backend
```

2. Build the project:
```bash
mvn clean install
```

3. Run the application:
```bash
mvn spring-boot:run
```

Or run the JAR directly:
```bash
java -jar target/proctoring-system-1.0.0.jar
```

Backend will start on: `http://localhost:8080`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd proctoring-system/frontend
```

2. Serve the files using any HTTP server:

**Using Python:**
```bash
python -m http.server 5500
```

**Using Node.js (http-server):**
```bash
npx http-server -p 5500
```

**Using VS Code Live Server:**
- Install "Live Server" extension
- Right-click on `index.html` → "Open with Live Server"

Frontend will be available at: `http://localhost:5500`

## Usage

### Demo Credentials

**Student:**
- User ID: `student123`
- Password: `pass123`

**Admin:**
- User ID: `admin`
- Password: `admin123`

### Student Workflow

1. Open `http://localhost:5500`
2. Login with student credentials
3. Allow camera and microphone permissions
4. Exam starts in fullscreen mode
5. Answer questions
6. Submit exam or wait for auto-submit

### Admin Workflow

1. Open `http://localhost:5500`
2. Login with admin credentials
3. View dashboard statistics
4. Browse exam sessions
5. Click "View" to see session details
6. Review recordings and activity logs

## API Endpoints

### Session Management
- `POST /api/sessions/create` - Create new exam session
- `PUT /api/sessions/update` - Update session status
- `POST /api/sessions/end` - End exam session
- `GET /api/sessions/{sessionId}` - Get session details
- `GET /api/sessions/all` - Get all sessions
- `GET /api/sessions/status/{status}` - Filter by status
- `GET /api/sessions/user/{userId}` - Get user sessions

### Event Logging
- `POST /api/events/log` - Log monitoring event
- `GET /api/events/session/{sessionId}` - Get session events
- `GET /api/events/user/{userId}` - Get user events
- `GET /api/events/all` - Get all events
- `GET /api/events/count/{sessionId}/{eventType}` - Count events

### Recording Management
- `POST /api/recording/upload` - Upload recording chunk
- `GET /api/recording/session/{sessionId}` - Get session recordings
- `GET /api/recording/user/{userId}` - Get user recordings
- `GET /api/recording/download/{recordingId}` - Download recording
- `GET /api/recording/stream/{recordingId}` - Stream recording

## Monitoring Events

The system tracks these event types:

- `SESSION_START` - Exam session started
- `SESSION_END` - Exam session ended
- `TAB_SWITCH` - Student switched tabs
- `FULLSCREEN_EXIT` - Student exited fullscreen
- `CAMERA_DISCONNECT` - Camera feed interrupted
- `CAMERA_ERROR` - Camera access denied
- `COPY_ATTEMPT` - Student attempted to copy
- `PASTE_ATTEMPT` - Student attempted to paste

## Database Schema

### exam_sessions
- id (PK)
- session_id (unique)
- user_id
- user_name
- exam_name
- start_time
- end_time
- duration
- status (active/completed/flagged)
- warning_count
- recording_path
- created_at
- updated_at

### event_logs
- id (PK)
- session_id
- user_id
- event_type
- event_message
- timestamp
- created_at

### recordings
- id (PK)
- session_id
- user_id
- file_name
- file_path
- file_size
- chunk_number
- uploaded_at

## Configuration

### Recording Storage
Change storage location in `application.properties`:
```properties
recording.storage.path=./recordings
```

### CORS Origins
Add allowed origins in `application.properties`:
```properties
cors.allowed.origins=http://localhost:3000,http://localhost:5500
```

### File Upload Limits
Adjust in `application.properties`:
```properties
spring.servlet.multipart.max-file-size=100MB
spring.servlet.multipart.max-request-size=100MB
```

## Deployment

### Backend Deployment (Linux Server via Termius)

1. Connect to server via Termius:
```bash
ssh user@your-server-ip
```

2. Install Java 17:
```bash
sudo apt update
sudo apt install openjdk-17-jdk
```

3. Upload JAR file:
```bash
scp target/proctoring-system-1.0.0.jar user@server:/opt/proctoring/
```

4. Run as background service:
```bash
nohup java -jar /opt/proctoring/proctoring-system-1.0.0.jar > app.log 2>&1 &
```

5. Or create systemd service:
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

### Frontend Deployment
- Deploy to any static hosting (Nginx, Apache, Netlify, Vercel)
- Update API_BASE URL in JS files to point to backend server

## Future Enhancements

- [ ] AI-based face detection (multiple faces)
- [ ] Audio analysis for suspicious sounds
- [ ] Screen sharing monitoring
- [ ] Real-time admin alerts
- [ ] JWT authentication
- [ ] Email notifications
- [ ] Report generation (PDF)
- [ ] Mobile app support

## License

MIT License

## Support

For issues or questions, please create an issue in the repository.
