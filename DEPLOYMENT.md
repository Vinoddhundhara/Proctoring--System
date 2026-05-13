# Deployment Guide

## Local Development

### Backend
```bash
cd backend
mvn clean install
mvn spring-boot:run
```

### Frontend
```bash
cd frontend
python -m http.server 5500
# or
npx http-server -p 5500
```

## Production Deployment

### 1. Backend Deployment on Linux Server

#### Prerequisites
- Linux server (Ubuntu 20.04+ recommended)
- Java 17 installed
- MySQL 8.0 installed
- SSH access (use Termius for easy management)

#### Step-by-Step

**Connect via Termius:**
```bash
ssh username@your-server-ip
```

**Install Java 17:**
```bash
sudo apt update
sudo apt install openjdk-17-jdk -y
java -version
```

**Install MySQL:**
```bash
sudo apt install mysql-server -y
sudo mysql_secure_installation
```

**Create Database:**
```bash
sudo mysql -u root -p
```
```sql
CREATE DATABASE proctoring_db;
CREATE USER 'proctoring_user'@'localhost' IDENTIFIED BY 'strong_password';
GRANT ALL PRIVILEGES ON proctoring_db.* TO 'proctoring_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

**Create Application Directory:**
```bash
sudo mkdir -p /opt/proctoring
sudo chown $USER:$USER /opt/proctoring
```

**Build JAR locally:**
```bash
cd backend
mvn clean package -DskipTests
```

**Upload JAR to server (from local machine):**
```bash
scp target/proctoring-system-1.0.0.jar username@server-ip:/opt/proctoring/
```

**Update application.properties on server:**
```bash
cd /opt/proctoring
nano application.properties
```

```properties
server.port=8080
spring.datasource.url=jdbc:mysql://localhost:3306/proctoring_db
spring.datasource.username=proctoring_user
spring.datasource.password=strong_password
recording.storage.path=/opt/proctoring/recordings
```

**Create recordings directory:**
```bash
mkdir -p /opt/proctoring/recordings
```

**Run application:**
```bash
java -jar proctoring-system-1.0.0.jar --spring.config.location=application.properties
```

#### Create Systemd Service (Recommended)

**Create service file:**
```bash
sudo nano /etc/systemd/system/proctoring.service
```

```ini
[Unit]
Description=Proctoring System Backend
After=network.target mysql.service

[Service]
Type=simple
User=ubuntu
WorkingDirectory=/opt/proctoring
ExecStart=/usr/bin/java -jar /opt/proctoring/proctoring-system-1.0.0.jar --spring.config.location=/opt/proctoring/application.properties
Restart=on-failure
RestartSec=10
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
```

**Enable and start service:**
```bash
sudo systemctl daemon-reload
sudo systemctl enable proctoring
sudo systemctl start proctoring
sudo systemctl status proctoring
```

**View logs:**
```bash
sudo journalctl -u proctoring -f
```

**Manage service:**
```bash
sudo systemctl stop proctoring      # Stop
sudo systemctl restart proctoring   # Restart
sudo systemctl status proctoring    # Check status
```

### 2. Frontend Deployment

#### Option A: Nginx (Recommended)

**Install Nginx:**
```bash
sudo apt install nginx -y
```

**Create site configuration:**
```bash
sudo nano /etc/nginx/sites-available/proctoring
```

```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    root /var/www/proctoring;
    index index.html;
    
    location / {
        try_files $uri $uri/ =404;
    }
    
    # Proxy API requests to backend
    location /api/ {
        proxy_pass http://localhost:8080/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

**Enable site:**
```bash
sudo ln -s /etc/nginx/sites-available/proctoring /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

**Upload frontend files:**
```bash
sudo mkdir -p /var/www/proctoring
sudo chown $USER:$USER /var/www/proctoring
```

From local machine:
```bash
scp -r frontend/* username@server-ip:/var/www/proctoring/
```

**Update API_BASE in JS files:**
```javascript
const API_BASE = 'http://your-domain.com/api';
// or
const API_BASE = 'http://your-server-ip:8080/api';
```

#### Option B: Apache

**Install Apache:**
```bash
sudo apt install apache2 -y
```

**Create virtual host:**
```bash
sudo nano /etc/apache2/sites-available/proctoring.conf
```

```apache
<VirtualHost *:80>
    ServerName your-domain.com
    DocumentRoot /var/www/proctoring
    
    <Directory /var/www/proctoring>
        Options Indexes FollowSymLinks
        AllowOverride All
        Require all granted
    </Directory>
    
    # Proxy API requests
    ProxyPass /api http://localhost:8080/api
    ProxyPassReverse /api http://localhost:8080/api
</VirtualHost>
```

**Enable modules and site:**
```bash
sudo a2enmod proxy proxy_http
sudo a2ensite proctoring
sudo systemctl restart apache2
```

### 3. SSL/HTTPS Setup (Let's Encrypt)

**Install Certbot:**
```bash
sudo apt install certbot python3-certbot-nginx -y
```

**Get certificate:**
```bash
sudo certbot --nginx -d your-domain.com
```

**Auto-renewal:**
```bash
sudo certbot renew --dry-run
```

### 4. Firewall Configuration

**Allow necessary ports:**
```bash
sudo ufw allow 22/tcp      # SSH
sudo ufw allow 80/tcp      # HTTP
sudo ufw allow 443/tcp     # HTTPS
sudo ufw allow 8080/tcp    # Backend (if direct access needed)
sudo ufw enable
sudo ufw status
```

### 5. Monitoring & Maintenance

**Check backend logs:**
```bash
sudo journalctl -u proctoring -f
```

**Check Nginx logs:**
```bash
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

**Monitor disk space (recordings):**
```bash
df -h /opt/proctoring/recordings
```

**Backup database:**
```bash
mysqldump -u proctoring_user -p proctoring_db > backup_$(date +%Y%m%d).sql
```

**Update application:**
```bash
# Upload new JAR
scp target/proctoring-system-1.0.0.jar username@server:/opt/proctoring/

# Restart service
sudo systemctl restart proctoring
```

## Docker Deployment (Alternative)

### Backend Dockerfile
```dockerfile
FROM openjdk:17-jdk-slim
WORKDIR /app
COPY target/proctoring-system-1.0.0.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
```

### Docker Compose
```yaml
version: '3.8'

services:
  mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: rootpass
      MYSQL_DATABASE: proctoring_db
      MYSQL_USER: proctoring_user
      MYSQL_PASSWORD: userpass
    volumes:
      - mysql_data:/var/lib/mysql
    ports:
      - "3306:3306"

  backend:
    build: ./backend
    ports:
      - "8080:8080"
    environment:
      SPRING_DATASOURCE_URL: jdbc:mysql://mysql:3306/proctoring_db
      SPRING_DATASOURCE_USERNAME: proctoring_user
      SPRING_DATASOURCE_PASSWORD: userpass
    depends_on:
      - mysql
    volumes:
      - recordings:/app/recordings

  frontend:
    image: nginx:alpine
    ports:
      - "80:80"
    volumes:
      - ./frontend:/usr/share/nginx/html
      - ./nginx.conf:/etc/nginx/conf.d/default.conf

volumes:
  mysql_data:
  recordings:
```

**Run with Docker:**
```bash
docker-compose up -d
```

## Troubleshooting

### Backend won't start
```bash
# Check Java version
java -version

# Check if port is in use
sudo netstat -tulpn | grep 8080

# Check logs
sudo journalctl -u proctoring -n 100
```

### Database connection issues
```bash
# Test MySQL connection
mysql -u proctoring_user -p proctoring_db

# Check MySQL status
sudo systemctl status mysql
```

### Frontend can't reach backend
- Check CORS configuration in `application.properties`
- Verify API_BASE URL in frontend JS files
- Check firewall rules
- Test API directly: `curl http://localhost:8080/api/sessions/all`

### Recording upload fails
- Check disk space: `df -h`
- Verify directory permissions: `ls -la /opt/proctoring/recordings`
- Check file size limits in `application.properties`

## Performance Optimization

### Backend
- Increase JVM heap size: `-Xmx2g -Xms1g`
- Enable connection pooling
- Configure database indexes
- Use caching for frequently accessed data

### Database
```sql
-- Add indexes
CREATE INDEX idx_session_id ON event_logs(session_id);
CREATE INDEX idx_user_id ON exam_sessions(user_id);
CREATE INDEX idx_status ON exam_sessions(status);
```

### Nginx
```nginx
# Enable gzip compression
gzip on;
gzip_types text/css application/javascript application/json;

# Enable caching
location ~* \.(js|css|png|jpg|jpeg|gif|ico)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

## Security Checklist

- [ ] Change default database passwords
- [ ] Enable HTTPS/SSL
- [ ] Configure firewall rules
- [ ] Implement rate limiting
- [ ] Add authentication/authorization
- [ ] Sanitize file uploads
- [ ] Regular security updates
- [ ] Backup strategy in place
- [ ] Monitor logs for suspicious activity
- [ ] Restrict database access to localhost only
