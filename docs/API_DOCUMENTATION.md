# ChillTogether Backend API Documentation

## Overview

The ChillTogether backend provides RESTful APIs and WebSocket endpoints for real-time watch party and video calling functionality. Built with Spring Boot and integrated with Supabase for authentication and data persistence.

**Base URL:** `http://localhost:8080/api`  
**WebSocket URL:** `ws://localhost:8080/ws`

## Authentication

All API endpoints (except authentication endpoints) require a valid JWT token in the Authorization header:

```
Authorization: Bearer <jwt_token>
```

### Authentication Endpoints

#### POST /auth/login
Login with email and password or OTP.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "jwt_token_here",
    "user": {
      "id": "user_id",
      "email": "user@example.com",
      "name": "User Name"
    }
  }
}
```

#### POST /auth/send-otp
Send OTP to email for passwordless login.

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "OTP sent successfully"
}
```

#### POST /auth/verify-otp
Verify OTP and login.

**Request Body:**
```json
{
  "email": "user@example.com",
  "otp": "123456"
}
```

**Response:**
```json
{
  "success": true,
  "message": "OTP verified successfully",
  "data": {
    "token": "jwt_token_here",
    "user": {
      "id": "user_id",
      "email": "user@example.com"
    }
  }
}
```

## Room Management

### GET /rooms
Get list of active rooms (requires authentication).

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "room_id",
      "name": "Room Name",
      "hostId": "host_user_id",
      "participantCount": 3,
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

### POST /rooms
Create a new room (requires authentication).

**Request Body:**
```json
{
  "name": "My Watch Party",
  "maxParticipants": 10,
  "allowScreenShare": true,
  "allowChat": true,
  "allowVoice": true,
  "allowVideo": true
}
```

**Response:**
```json
{
  "success": true,
  "message": "Room created successfully",
  "data": {
    "id": "room_id",
    "name": "My Watch Party",
    "hostId": "user_id",
    "joinCode": "ABC123",
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

### GET /rooms/{roomId}
Get room details (requires authentication).

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "room_id",
    "name": "Room Name",
    "hostId": "host_user_id",
    "participants": [
      {
        "id": "user_id",
        "email": "user@example.com",
        "joinedAt": "2024-01-01T00:00:00Z"
      }
    ],
    "settings": {
      "maxParticipants": 10,
      "allowScreenShare": true,
      "allowChat": true,
      "allowVoice": true,
      "allowVideo": true
    }
  }
}
```

### POST /rooms/{roomId}/join
Join a room (requires authentication).

**Request Body:**
```json
{
  "joinCode": "ABC123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Joined room successfully",
  "data": {
    "roomId": "room_id",
    "participantId": "participant_id"
  }
}
```

### POST /rooms/{roomId}/leave
Leave a room (requires authentication).

**Response:**
```json
{
  "success": true,
  "message": "Left room successfully"
}
```

## Chat

### GET /rooms/{roomId}/messages
Get chat messages for a room (requires authentication).

**Query Parameters:**
- `limit` (optional): Number of messages to retrieve (default: 50)
- `offset` (optional): Offset for pagination (default: 0)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "message_id",
      "content": "Hello everyone!",
      "userId": "user_id",
      "user": {
        "id": "user_id",
        "email": "user@example.com"
      },
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

### POST /rooms/{roomId}/messages
Send a chat message (requires authentication).

**Request Body:**
```json
{
  "content": "Hello everyone!"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Message sent successfully",
  "data": {
    "id": "message_id",
    "content": "Hello everyone!",
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

## WebSocket Events

### Connection
Connect to WebSocket at `ws://localhost:8080/ws` with JWT token in query parameter:
```
ws://localhost:8080/ws?token=jwt_token_here
```

### Events

#### Join Room
```json
{
  "type": "join_room",
  "data": {
    "roomId": "room_id"
  }
}
```

#### Leave Room
```json
{
  "type": "leave_room",
  "data": {
    "roomId": "room_id"
  }
}
```

#### Send Message
```json
{
  "type": "chat_message",
  "data": {
    "roomId": "room_id",
    "content": "Hello everyone!"
  }
}
```

#### WebRTC Signaling
```json
{
  "type": "webrtc_offer",
  "data": {
    "roomId": "room_id",
    "targetUserId": "target_user_id",
    "offer": "sdp_offer_data"
  }
}
```

```json
{
  "type": "webrtc_answer",
  "data": {
    "roomId": "room_id",
    "targetUserId": "target_user_id",
    "answer": "sdp_answer_data"
  }
}
```

```json
{
  "type": "webrtc_ice_candidate",
  "data": {
    "roomId": "room_id",
    "targetUserId": "target_user_id",
    "candidate": "ice_candidate_data"
  }
}
```

#### Screen Share
```json
{
  "type": "screen_share_start",
  "data": {
    "roomId": "room_id"
  }
}
```

```json
{
  "type": "screen_share_stop",
  "data": {
    "roomId": "room_id"
  }
}
```

## Error Responses

All error responses follow this format:

```json
{
  "success": false,
  "message": "Error description",
  "error": "ERROR_CODE"
}
```

### Common Error Codes
- `UNAUTHORIZED`: Invalid or missing JWT token
- `FORBIDDEN`: Insufficient permissions
- `NOT_FOUND`: Resource not found
- `VALIDATION_ERROR`: Invalid request data
- `ROOM_FULL`: Room has reached maximum capacity
- `INVALID_JOIN_CODE`: Invalid room join code

## Rate Limiting

API endpoints are rate limited:
- Authentication endpoints: 5 requests per minute per IP
- Room operations: 30 requests per minute per user
- Chat messages: 60 requests per minute per user

Rate limit headers are included in responses:
```
X-RateLimit-Limit: 30
X-RateLimit-Remaining: 29
X-RateLimit-Reset: 1640995200
```

## Health Check

### GET /actuator/health
Check application health status.

**Response:**
```json
{
  "status": "UP",
  "components": {
    "db": {
      "status": "UP"
    },
    "diskSpace": {
      "status": "UP"
    }
  }
}
```

## Development Notes

- All timestamps are in ISO 8601 format (UTC)
- Room IDs and User IDs are UUIDs
- WebSocket connections are automatically cleaned up on disconnect
- File uploads for avatars/media are handled via Supabase Storage
- Database operations use Supabase PostgreSQL with Row Level Security (RLS)

## Testing

Use the provided Postman collection or curl commands for API testing:

```bash
# Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password"}'

# Create Room
curl -X POST http://localhost:8080/api/rooms \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"name":"Test Room","maxParticipants":5}'
```
