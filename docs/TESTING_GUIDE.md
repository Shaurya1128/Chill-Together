# ChillTogether Backend Testing Guide

## Prerequisites

Before running tests, ensure you have:

1. **Java 17+** installed
2. **Maven** installed
3. **Supabase project** set up with database and authentication
4. **Environment variables** configured (see `application.properties`)

## Test Environment Setup

### 1. Environment Configuration

Create a test environment file `application-test.properties`:

```properties
# Test Database Configuration
supabase.url=https://your-test-project.supabase.co
supabase.key=your-test-anon-key
supabase.service.role.key=your-test-service-role-key

# JWT Configuration
jwt.secret=test-secret-key-minimum-32-characters
jwt.expiration=86400

# Server Configuration
server.port=8081
logging.level.root=INFO
logging.level.com.chilltogether=DEBUG
```

### 2. Test Database Schema

Run the organized database setup scripts on your test Supabase instance:

```bash
# Navigate to database directory
cd database

# Execute each script in order:
# 1. schema.sql - Core tables, indexes, and constraints
# 2. security.sql - Row Level Security policies and permissions
# 3. functions.sql - Database functions and triggers
# 4. setup.sql - Supabase configuration and migrations
```

## Running the Backend

### 1. Start the Application

```bash
# Navigate to backend directory
cd c:\Users\anura\Downloads\chill-together\backend

# Run with Maven
mvn spring-boot:run

# Or run with specific profile
mvn spring-boot:run -Dspring-boot.run.profiles=test
```

### 2. Verify Application Startup

The application should start on port 8080 (or 8081 for test profile) and you should see:

```
2025-09-10 18:30:00.000  INFO --- [main] c.c.ChillTogetherApplication : Started ChillTogetherApplication in 3.456 seconds
2025-09-10 18:30:00.000  INFO --- [main] c.c.ChillTogetherApplication : ChillTogether Backend started successfully!
```

## Manual API Testing

### 1. Health Check

```bash
curl -X GET http://localhost:8080/actuator/health
```

Expected Response:
```json
{
  "status": "UP"
}
```

### 2. Request OTP

```bash
curl -X POST http://localhost:8080/api/auth/request-otp \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com"
  }'
```

Expected Response:
```json
{
  "success": true,
  "message": "OTP sent successfully"
}
```

### 3. Verify OTP (Mock)

```bash
curl -X POST http://localhost:8080/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "token": "123456"
  }'
```

Expected Response:
```json
{
  "success": true,
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4...",
  "expires_in": 86400,
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "test@example.com",
    "name": "Test User",
    "isOnline": true
  }
}
```

### 4. Create Room (with JWT)

```bash
# Replace <JWT_TOKEN> with actual token from step 3
curl -X POST http://localhost:8080/api/rooms/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -d '{
    "name": "Test Room",
    "description": "Testing room creation",
    "roomType": "watch_party",
    "maxParticipants": 10
  }'
```

Expected Response:
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Test Room",
    "description": "Testing room creation",
    "roomType": "watch_party",
    "createdBy": "550e8400-e29b-41d4-a716-446655440001",
    "maxParticipants": 10,
    "currentParticipants": 1,
    "isActive": true,
    "createdAt": "2025-09-10T18:30:00Z"
  }
}
```

## WebSocket Testing

### 1. Using Browser Console

Open browser console and run:

```javascript
// Connect to WebSocket
const socket = new SockJS('http://localhost:8080/ws');
const stompClient = Stomp.over(socket);

// Connect with JWT token
stompClient.connect({
    'Authorization': 'Bearer <JWT_TOKEN>'
}, function(frame) {
    console.log('Connected: ' + frame);
    
    // Subscribe to room messages
    stompClient.subscribe('/topic/room/YOUR_ROOM_ID/messages', function(message) {
        console.log('Received message:', JSON.parse(message.body));
    });
    
    // Send a test message
    stompClient.send('/app/room/YOUR_ROOM_ID/message', {}, JSON.stringify({
        content: 'Hello from WebSocket!',
        messageType: 'text'
    }));
});
```

### 2. Using WebSocket Testing Tools

**Recommended Tools:**
- **Postman** (has WebSocket support)
- **wscat** (command line tool)
- **Browser DevTools** (Network tab)

## Load Testing

### 1. Simple Load Test with curl

Create a script `load_test.sh`:

```bash
#!/bin/bash

# Number of concurrent requests
CONCURRENT=10
# Number of requests per thread
REQUESTS=100

echo "Starting load test..."
echo "Concurrent users: $CONCURRENT"
echo "Requests per user: $REQUESTS"

for i in $(seq 1 $CONCURRENT); do
    {
        for j in $(seq 1 $REQUESTS); do
            curl -s -X GET http://localhost:8080/actuator/health > /dev/null
        done
        echo "Thread $i completed"
    } &
done

wait
echo "Load test completed"
```

Run the script:
```bash
chmod +x load_test.sh
./load_test.sh
```

### 2. Advanced Load Testing with Apache Bench

```bash
# Install Apache Bench (ab)
# On Windows: Download from Apache HTTP Server binaries

# Test health endpoint
ab -n 1000 -c 10 http://localhost:8080/actuator/health

# Test with POST data (create room)
ab -n 100 -c 5 -p room_data.json -T application/json -H "Authorization: Bearer <JWT_TOKEN>" http://localhost:8080/api/rooms/create
```

## Common Issues & Troubleshooting

### 1. Application Won't Start

**Issue:** Port already in use
```
Error: Port 8080 is already in use
```

**Solution:**
```bash
# Find process using port 8080
netstat -ano | findstr :8080

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F

# Or use different port
mvn spring-boot:run -Dserver.port=8081
```

### 2. Database Connection Issues

**Issue:** Cannot connect to Supabase
```
Error: Connection refused to Supabase database
```

**Solutions:**
1. Verify Supabase URL and keys in `application.properties`
2. Check network connectivity
3. Verify database is running and accessible
4. Check Supabase dashboard for connection limits

### 3. JWT Authentication Issues

**Issue:** JWT token validation fails
```
Error: JWT signature does not match locally computed signature
```

**Solutions:**
1. Verify `jwt.secret` is at least 32 characters
2. Check token expiration time
3. Ensure consistent secret across restarts
4. Verify token format (Bearer prefix)

### 4. WebSocket Connection Issues

**Issue:** WebSocket connection fails
```
Error: WebSocket connection failed
```

**Solutions:**
1. Check CORS configuration
2. Verify WebSocket endpoint URL
3. Check firewall/proxy settings
4. Test with simple WebSocket client first

### 5. Memory Issues

**Issue:** Out of memory errors
```
Error: java.lang.OutOfMemoryError: Java heap space
```

**Solutions:**
```bash
# Increase heap size
export MAVEN_OPTS="-Xmx2048m -Xms1024m"
mvn spring-boot:run

# Or set in application.properties
spring.application.name=ChillTogether
spring.jpa.hibernate.ddl-auto=none
server.tomcat.max-threads=200
```

## Performance Monitoring

### 1. Application Metrics

Access Spring Boot Actuator endpoints:

```bash
# Health check
curl http://localhost:8080/actuator/health

# Application info
curl http://localhost:8080/actuator/info

# Metrics
curl http://localhost:8080/actuator/metrics

# Memory usage
curl http://localhost:8080/actuator/metrics/jvm.memory.used
```

### 2. Database Performance

Monitor Supabase dashboard for:
- Connection count
- Query performance
- Database size
- API requests/minute

### 3. WebSocket Connections

Monitor WebSocket connections in application logs:
```
grep "WebSocket" logs/application.log | tail -20
```

## Automated Testing

### 1. Comprehensive Test Suite (Implemented)

The project includes a full test suite with the following structure:
```
backend/src/test/java/com/chilltogether/
├── ChillTogetherApplicationTests.java    # Application context tests
├── config/                               # Configuration tests
│   ├── JwtConfigTest.java               # JWT configuration validation
│   └── SecurityConfigTest.java          # Security configuration tests
├── controller/                           # Integration tests
│   ├── AuthControllerTest.java          # Authentication endpoint tests
│   └── RoomControllerTest.java          # Room management endpoint tests
├── service/                              # Unit tests
│   ├── AuthServiceTest.java             # Authentication service tests
│   └── RoomServiceTest.java             # Room service tests
└── util/                                 # Utility tests
    └── SecurityUtilsTest.java           # Security utilities tests
```

### 2. Running Tests

Execute the comprehensive test suite:
```bash
# Run all tests
cd backend
mvn test

# Run specific test class
mvn test -Dtest=AuthControllerTest

# Run tests with coverage report
mvn test jacoco:report

# Run tests with specific profile
mvn test -Dspring.profiles.active=test

# Run only unit tests (exclude integration tests)
mvn test -Dgroups=unit

# Run only integration tests
mvn test -Dgroups=integration
```

### 3. Test Coverage

The test suite provides comprehensive coverage:
- **Unit Tests**: Service layer business logic with Mockito mocking
- **Integration Tests**: Controller endpoints with mocked Supabase
- **Configuration Tests**: JWT and security configuration validation
- **Application Tests**: Spring context loading and bean validation

Coverage targets: >80% with detailed JaCoCo reports in `target/site/jacoco/`.

## Deployment Testing

### 1. Production Readiness Checklist

- [ ] All environment variables configured
- [ ] Database migrations applied
- [ ] SSL/TLS certificates configured
- [ ] CORS settings for production domains
- [ ] Rate limiting configured
- [ ] Logging configured for production
- [ ] Health checks responding
- [ ] WebSocket connections working
- [ ] Authentication flow working
- [ ] Room creation/joining working
- [ ] Message sending/receiving working

### 2. Production Smoke Tests

```bash
# Test production endpoints (replace with actual production URL)
PROD_URL="https://api.chilltogether.app"

# Health check
curl $PROD_URL/actuator/health

# Request OTP
curl -X POST $PROD_URL/api/auth/request-otp \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com"}'

# Verify WebSocket endpoint
curl -I $PROD_URL/ws
```

This testing guide provides comprehensive coverage for manual testing, load testing, troubleshooting, and monitoring your ChillTogether backend. Follow these steps to ensure your backend is working correctly before connecting it to the frontend.
