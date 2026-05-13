# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Setup Database

```bash
# Start MySQL
mysql -u root -p

# Create database
CREATE DATABASE proctoring_db;
EXIT;
```

### Step 2: Start Backend

```bash
cd proctoring-system/backend

# Build
mvn clean install

# Run
mvn spring-boot:run
```

Backend will start on: **http://localhost:8080**

### Step 3: Start Frontend

```bash
cd proctoring-system/frontend

# Using Python
python -m http.server 5500

# OR using Node.js
npx http-server -p 5500
```

Frontend will be available at: **http://localhost:5500**

### Step 4: Test the System

1. Open browser: **http://localhost:5500**

2. **Login as Student:**
   - User ID: `student123`
   - Password: `pass123`
   - Role: Student

3. **Allow camera/microphone permissions**

4. **Take the exam** (10 sample questions)

5. **Logout and login as Admin:**
   - User ID: `admin`
   - Password: `admin123`
   - Role: Admin

6. **View the session** in admin panel

## 📋 What You'll See

### Student View
- ✅ Live webcam feed
- ✅ Timer countdown
- ✅ Multiple choice questions
- ✅ Activity log (tab switches, violations)
- ✅ Warning system (3 strikes)

### Admin View
- ✅ Dashboard with statistics
- ✅ All exam sessions
- ✅ Session details with recordings
- ✅ Activity timeline
- ✅ Violation counts

## 🔧 Configuration

### Change Database Password

Edit `backend/src/main/resources/application.properties`:
```properties
spring.datasource.username=root
spring.datasource.password=YOUR_PASSWORD
```

### Change Backend Port

Edit `application.properties`:
```properties
server.port=8080
```

### Change Recording Storage

Edit `application.properties`:
```properties
recording.storage.path=./recordings
```

## 🧪 Test API Endpoints

```bash
# Get all sessions
curl http://localhost:8080/api/sessions/all

# Get all events
curl http://localhost:8080/api/events/all
```

## ❗ Troubleshooting

### Backend won't start
- Check if MySQL is running
- Verify database credentials
- Check if port 8080 is available

### Frontend can't connect
- Verify backend is running on port 8080
- Check browser console for errors
- Allow camera/microphone permissions

### Camera not working
- Use HTTPS or localhost (required for camera access)
- Check browser permissions
- Try different browser (Chrome recommended)

## 📚 Next Steps

- Read [README.md](README.md) for full documentation
- Read [DEPLOYMENT.md](DEPLOYMENT.md) for production deployment
- Customize questions in `frontend/js/exam.js`
- Add authentication in backend
- Implement AI-based monitoring

## 🎯 Key Features to Test

1. **Tab Switch Detection**: Switch to another tab during exam
2. **Fullscreen Exit**: Press ESC to exit fullscreen
3. **Copy Prevention**: Try to copy question text
4. **Timer**: Watch the countdown timer
5. **Warning System**: Trigger 3 violations to see auto-submit
6. **Admin Panel**: View recordings and activity logs

## 💡 Tips

- Use Chrome or Firefox for best compatibility
- Test on localhost first before deploying
- Check browser console for debugging
- Monitor backend logs for API calls
- Recordings are saved in `./recordings` folder

## 🆘 Need Help?

Check the logs:
```bash
# Backend logs (in terminal where you ran mvn spring-boot:run)
# Frontend logs (browser console - F12)
```

Common issues:
- **Port already in use**: Change port in application.properties
- **Database connection failed**: Check MySQL is running
- **CORS errors**: Verify CORS configuration in backend
- **Camera blocked**: Check browser permissions

Enjoy testing your proctoring system! 🎉
