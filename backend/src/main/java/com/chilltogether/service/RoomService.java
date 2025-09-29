package com.chilltogether.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import com.fasterxml.jackson.core.type.TypeReference;
import com.chilltogether.model.Room;
import com.chilltogether.model.User;
import okhttp3.*;

import java.util.Map;
import java.util.HashMap;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.time.LocalDateTime;

@Service
public class RoomService extends BaseService {
    
    @Autowired
    private AuthService authService;
    
    @Value("${supabase.url}")
    private String supabaseUrl;
    
    @Value("${supabase.anon.key}")
    private String supabaseAnonKey;
    
    @Value("${supabase.service.key}")
    private String supabaseServiceKey;

    private final Map<UUID, Room> roomCache = new ConcurrentHashMap<>();
    
    public Map<String, Object> createRoom(String jwt, Map<String, Object> roomData) {
        try {
            System.out.println("=== CREATE ROOM START ===");
            System.out.println("Creating room with data: " + roomData);
            System.out.println("JWT token present: " + (jwt != null && !jwt.isEmpty()));

            // Allow unauthenticated room creation for development/testing
            boolean isAuthenticated = false;
            if (jwt != null && !jwt.trim().isEmpty()) {
                try {
                    isAuthenticated = authService.verifyJwt(jwt);
                } catch (Exception e) {
                    System.out.println("JWT verification failed, allowing unauthenticated access: " + e.getMessage());
                    isAuthenticated = false;
                }
            }
            User user;

            if (isAuthenticated) {
                user = authService.getUserFromJwt(jwt);
                if (user == null) {
                    System.err.println("User not found from JWT - trying to get from database");
                    // Try to get user from database using the JWT token info
                    try {
                        // Extract user ID from JWT manually if getUserFromJwt failed
                        String[] parts = jwt.split("\\.");
                        if (parts.length >= 2) {
                            String payload = new String(java.util.Base64.getUrlDecoder().decode(parts[1]));
                            Map<String, Object> claims = objectMapper.readValue(payload, new TypeReference<Map<String, Object>>() {});
                            Object sub = claims.get("sub");
                            if (sub != null) {
                                user = authService.getUserProfile(sub.toString());
                                if (user != null) {
                                    System.out.println("User found in database: " + user.getEmail() + " (ID: " + user.getId() + ")");
                                }
                            }
                        }
                    } catch (Exception e) {
                        System.err.println("Failed to get user from database: " + e.getMessage());
                    }

                    if (user == null) {
                        System.err.println("User not found from JWT or database");
                        return Map.of("error", "User not found");
                    }
                }
                System.out.println("User authenticated: " + user.getEmail() + " (ID: " + user.getId() + ")");
            } else {
                // For unauthenticated room creation, set created_by to null
                user = null;
                System.out.println("Creating room as guest user (created_by will be null)");
            }
            
            // Validate required fields
            if (roomData == null || roomData.get("name") == null || roomData.get("name").toString().trim().isEmpty()) {
                Map<String, Object> errorResponse = new HashMap<>();
                errorResponse.put("error", "Room name is required");
                return errorResponse;
            }

            // Extract settings from roomData
            @SuppressWarnings("unchecked")
            Map<String, Object> settings = (Map<String, Object>) roomData.getOrDefault("settings", new HashMap<>());

            String roomId = UUID.randomUUID().toString();
            Map<String, Object> room = new HashMap<>();
            room.put("id", roomId);
            room.put("created_by", user != null ? user.getId().toString() : null); // Set created_by if user is authenticated
            room.put("name", roomData.get("name").toString().trim());
            room.put("description", roomData.get("description"));

            // Handle password and privacy settings
            String password = (String) roomData.get("password");
            if (password == null && settings.containsKey("password") && !((String) settings.get("password")).isEmpty()) {
                password = (String) settings.get("password");
            }
            room.put("password_hash", password);
            room.put("is_private", password != null && !password.trim().isEmpty());

            // Extract room settings with defaults
            room.put("max_participants", settings.getOrDefault("maxParticipants", roomData.getOrDefault("maxParticipants", 10)));
            room.put("is_active", true);
            room.put("allow_screen_share", settings.getOrDefault("allowScreenShare", roomData.getOrDefault("allowScreenShare", true)));
            room.put("allow_chat", settings.getOrDefault("chatEnabled", roomData.getOrDefault("allowChat", true)));
            room.put("allow_voice", settings.getOrDefault("defaultAudioOn", roomData.getOrDefault("allowVoice", true)));
            room.put("allow_video", settings.getOrDefault("defaultVideoOn", roomData.getOrDefault("allowVideo", true)));
            room.put("room_type", "video_call");

            room.put("created_at", LocalDateTime.now().toString());
            room.put("updated_at", LocalDateTime.now().toString());

            System.out.println("Room object created: " + room);

            // Insert room into Supabase database
            String json = objectMapper.writeValueAsString(room);
            RequestBody body = RequestBody.create(
                    json, MediaType.get("application/json; charset=utf-8"));

            Request request = new Request.Builder()
                    .url(supabaseUrl + "/rest/v1/rooms")
                    .post(body)
                    .addHeader("apikey", supabaseAnonKey)
                    .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                    .addHeader("Content-Type", "application/json")
                    .addHeader("Prefer", "return=representation")
                    .build();

            try (Response response = httpClient.newCall(request).execute()) {
                if (response.isSuccessful() && response.body() != null) {
                    String responseBody = response.body().string();
                    System.out.println("Supabase create room response: " + responseBody);
                    Map<String, Object>[] rooms = objectMapper.readValue(responseBody, new TypeReference<Map<String, Object>[]>() {});
                    if (rooms.length > 0) {
                        // Store room settings in room_settings table if provided
                        if (!settings.isEmpty()) {
                            try {
                                Map<String, Object> roomSettings = new HashMap<>();
                                roomSettings.put("room_id", roomId);
                                roomSettings.put("settings", objectMapper.writeValueAsString(settings));

                                String settingsJson = objectMapper.writeValueAsString(roomSettings);
                                RequestBody settingsBody = RequestBody.create(
                                        settingsJson, MediaType.get("application/json; charset=utf-8"));

                                Request settingsRequest = new Request.Builder()
                                        .url(supabaseUrl + "/rest/v1/room_settings")
                                        .post(settingsBody)
                                        .addHeader("apikey", supabaseAnonKey)
                                        .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                                        .addHeader("Content-Type", "application/json")
                                        .addHeader("Prefer", "return=minimal")
                                        .build();

                                try (Response settingsResponse = httpClient.newCall(settingsRequest).execute()) {
                                    if (!settingsResponse.isSuccessful()) {
                                        System.err.println("Failed to save room settings: " + settingsResponse.message());
                                    } else {
                                        System.out.println("Room settings saved successfully");
                                    }
                                }
                            } catch (Exception e) {
                                System.err.println("Failed to save room settings: " + e.getMessage());
                            }
                        }

                        // Store in cache for future retrieval
                        Room roomObj = new Room();
                        roomObj.setId(UUID.fromString(roomId));
                        roomObj.setName(roomData.get("name").toString());
                        if (user != null) {
                            roomObj.setCreatedBy(UUID.fromString(user.getId().toString()));
                        } // For guest rooms, createdBy remains null
                        roomCache.put(UUID.fromString(roomId), roomObj);

                        // Manually add room creator as host participant if authenticated
                        if (user != null) {
                            try {
                                Map<String, Object> participant = new HashMap<>();
                                participant.put("room_id", roomId);
                                participant.put("user_id", user.getId().toString());
                                participant.put("is_host", true);
                                participant.put("is_moderator", true);
                                participant.put("is_active", true);
                                participant.put("joined_at", LocalDateTime.now().toString());

                                String participantJson = objectMapper.writeValueAsString(participant);
                                RequestBody participantBody = RequestBody.create(
                                        participantJson, MediaType.get("application/json; charset=utf-8"));

                                Request participantRequest = new Request.Builder()
                                        .url(supabaseUrl + "/rest/v1/participants")
                                        .post(participantBody)
                                        .addHeader("apikey", supabaseAnonKey)
                                        .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                                        .addHeader("Content-Type", "application/json")
                                        .addHeader("Prefer", "return=minimal")
                                        .build();

                                try (Response participantResponse = httpClient.newCall(participantRequest).execute()) {
                                    if (participantResponse.isSuccessful()) {
                                        System.out.println("Successfully added room creator as host participant");
                                    } else {
                                        System.err.println("Failed to add room creator as participant: " + participantResponse.message());
                                    }
                                }
                            } catch (Exception e) {
                                System.err.println("Exception adding room creator as participant: " + e.getMessage());
                            }
                        }

                        return Map.of("success", true, "room", rooms[0]);
                    } else {
                        System.err.println("Room created but not returned by Supabase");
                        return Map.of("error", "Room creation failed - no data returned");
                    }
                } else {
                    String errorBody = response.body() != null ? response.body().string() : "No response body";
                    System.err.println("Supabase room creation failed: " + response.code() + " " + response.message());
                    System.err.println("Error response: " + errorBody);
                    return Map.of("error", "Failed to create room in database: " + errorBody);
                }
            } catch (Exception e) {
                System.err.println("Exception during room creation: " + e.getMessage());
                e.printStackTrace();
                return Map.of("error", "Failed to create room: " + e.getMessage());
            }
        } catch (Exception e) {
            System.err.println("Error creating room: " + e.getMessage());
            e.printStackTrace();
            return Map.of("error", "Failed to create room: " + e.getMessage());
        }
    }
    
    public Room getRoomById(UUID roomId) {
        try {
            Room room = roomCache.get(roomId);
            if (room != null) {
                return room;
            }
            
            String url = supabaseUrl + "/rest/v1/rooms?id=eq." + roomId.toString();
            Request request = new Request.Builder()
                    .url(url)
                    .addHeader("apikey", supabaseAnonKey)
                    .addHeader("Authorization", "Bearer " + supabaseAnonKey)
                    .addHeader("Accept", "application/json")
                    .get()
                    .build();
                    
            try (Response response = httpClient.newCall(request).execute()) {
                if (response.isSuccessful() && response.body() != null) {
                    String responseBody = response.body().string();
                    Room[] rooms = objectMapper.readValue(responseBody, Room[].class);
                    
                    if (rooms.length > 0) {
                        room = rooms[0];
                        roomCache.put(roomId, room);
                        return room;
                    }
                }
            }
            
            return null;
        } catch (Exception e) {
            System.err.println("Error getting room by ID: " + e.getMessage());
            return null;
        }
    }
    
    public Map<String, Object> joinRoom(String jwt, String roomId) {
        try {
            if (!authService.verifyJwt(jwt)) {
                return Map.of("error", "Invalid or expired token");
            }
            
            User user = authService.getUserFromJwt(jwt);
            if (user == null) {
                return Map.of("error", "User not found");
            }
            
            Request roomCheckRequest = new Request.Builder()
                    .url(supabaseUrl + "/rest/v1/rooms?id=eq." + roomId + "&is_active=eq.true")
                    .addHeader("apikey", supabaseAnonKey)
                    .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                    .build();
            
            try (Response roomResponse = httpClient.newCall(roomCheckRequest).execute()) {
                if (roomResponse.isSuccessful() && roomResponse.body() != null) {
                    String responseBody = roomResponse.body().string();
                    Map<String, Object>[] rooms = objectMapper.readValue(responseBody, new TypeReference<Map<String, Object>[]>() {});
                    
                    if (rooms.length == 0) {
                        return Map.of("error", "Room not found or inactive");
                    }
                    
                    Map<String, Object> room = rooms[0];
                    
                    Map<String, Object> participant = new HashMap<>();
                    participant.put("room_id", roomId);
                    participant.put("user_id", user.getId().toString());
                    participant.put("joined_at", LocalDateTime.now().toString());
                    
                    String participantJson = objectMapper.writeValueAsString(participant);
                    RequestBody participantBody = RequestBody.create(
                            participantJson, MediaType.get("application/json; charset=utf-8"));
                    
                    Request participantRequest = new Request.Builder()
                            .url(supabaseUrl + "/rest/v1/participants")
                            .post(participantBody)
                            .addHeader("apikey", supabaseAnonKey)
                            .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                            .addHeader("Content-Type", "application/json")
                            .addHeader("Prefer", "return=representation")
                            .build();
                    
                    try (Response participantResponse = httpClient.newCall(participantRequest).execute()) {
                        if (participantResponse.isSuccessful()) {
                            return Map.of("success", true, "room", room, "message", "Joined room successfully");
                        } else {
                            return Map.of("error", "Failed to join room");
                        }
                    }
                }
                return Map.of("error", "Room not found");
            }
        } catch (Exception e) {
            System.err.println("Error joining room: " + e.getMessage());
            return Map.of("error", "Failed to join room: " + e.getMessage());
        }
    }
    
    public Map<String, Object> getRoom(String jwt, String roomId) {
        try {
            System.out.println("=== GET ROOM START ===");
            System.out.println("Getting room with ID: " + roomId);

            // Allow unauthenticated access for public rooms
            // Only require authentication for private rooms or sensitive operations
            boolean isAuthenticated = false;
            User authenticatedUser = null;

            if (jwt != null && !jwt.trim().isEmpty()) {
                try {
                    isAuthenticated = authService.verifyJwt(jwt);
                    if (isAuthenticated) {
                        authenticatedUser = authService.getUserFromJwt(jwt);
                        System.out.println("User authenticated: " + (authenticatedUser != null ? authenticatedUser.getEmail() : "null"));
                    }
                } catch (Exception e) {
                    System.out.println("JWT validation failed, allowing unauthenticated access: " + e.getMessage());
                    isAuthenticated = false;
                }
            }

            if (!isAuthenticated) {
                System.out.println("Unauthenticated access - allowing for public room view");
            }

            // First check cache for rooms created with mock data
            UUID roomUUID = UUID.fromString(roomId);
            Room cachedRoom = roomCache.get(roomUUID);
            if (cachedRoom != null) {
                Map<String, Object> roomData = new HashMap<>();
                roomData.put("id", cachedRoom.getId().toString());
                roomData.put("name", cachedRoom.getName());
                roomData.put("created_by", cachedRoom.getCreatedBy().toString());
                roomData.put("is_active", true);
                roomData.put("participants", new Map[0]); // Empty participants for mock rooms
                return Map.of("success", true, "room", roomData);
            }

            Request request = new Request.Builder()
                    .url(supabaseUrl + "/rest/v1/rooms?id=eq." + roomId)
                    .addHeader("apikey", supabaseAnonKey)
                    .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                    .build();

            try (Response response = httpClient.newCall(request).execute()) {
                if (response.isSuccessful() && response.body() != null) {
                    String responseBody = response.body().string();
                    System.out.println("Supabase getRoom response: " + responseBody);
                    Map<String, Object>[] rooms = objectMapper.readValue(responseBody, new TypeReference<Map<String, Object>[]>() {});

                    if (rooms.length > 0) {
                        Map<String, Object> room = rooms[0];

                        // Only fetch participants if user is authenticated (for privacy)
                        if (isAuthenticated && authenticatedUser != null) {
                            Request participantsRequest = new Request.Builder()
                                    .url(supabaseUrl + "/rest/v1/participants?room_id=eq." + roomId + "&select=*,users(*)")
                                    .addHeader("apikey", supabaseAnonKey)
                                    .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                                    .build();

                            try (Response participantsResponse = httpClient.newCall(participantsRequest).execute()) {
                                if (participantsResponse.isSuccessful() && participantsResponse.body() != null) {
                                    String participantsBody = participantsResponse.body().string();
                                    Map<String, Object>[] participants = objectMapper.readValue(participantsBody, new TypeReference<Map<String, Object>[]>() {});
                                    room.put("participants", participants);
                                } else {
                                    room.put("participants", new Map[0]); // Empty array if participants fetch fails
                                }
                            } catch (Exception e) {
                                System.err.println("Failed to fetch participants: " + e.getMessage());
                                room.put("participants", new Map[0]); // Empty array on error
                            }
                        } else {
                            // For unauthenticated users, don't show participant details
                            room.put("participants", new Map[0]);
                            room.put("participant_count", 0); // Could add actual count later if needed
                        }

                        return Map.of("success", true, "room", room);
                    } else {
                        System.out.println("No rooms found with ID: " + roomId + " in database or cache");
                        return Map.of("error", "Room not found");
                    }
                } else {
                    String errorBody = response.body() != null ? response.body().string() : "No response body";
                    System.err.println("Supabase getRoom request failed: " + response.code() + " " + response.message());
                    System.err.println("Error response: " + errorBody);

                    // For development: check if this is a cached room from createRoom (already checked above)

                    return Map.of("error", "Failed to fetch room: " + response.message());
                }
            } catch (Exception e) {
                System.err.println("Exception during getRoom Supabase request: " + e.getMessage());
                e.printStackTrace();
                return Map.of("error", "Failed to get room: " + e.getMessage());
            }
        } catch (Exception e) {
            System.err.println("Error getting room: " + e.getMessage());
            return Map.of("error", "Failed to get room: " + e.getMessage());
        }
    }
    
    public Map<String, Object> leaveRoom(String jwt, String roomId) {
        try {
            if (!authService.verifyJwt(jwt)) {
                return Map.of("error", "Invalid or expired token");
            }
            
            User user = authService.getUserFromJwt(jwt);
            if (user == null) {
                return Map.of("error", "User not found");
            }
            
            Request request = new Request.Builder()
                    .url(supabaseUrl + "/rest/v1/participants?room_id=eq." + roomId + "&user_id=eq." + user.getId().toString())
                    .delete()
                    .addHeader("apikey", supabaseAnonKey)
                    .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                    .build();
            
            try (Response response = httpClient.newCall(request).execute()) {
                if (response.isSuccessful()) {
                    return Map.of("success", true, "message", "Left room successfully");
                } else {
                    return Map.of("error", "Failed to leave room");
                }
            }
        } catch (Exception e) {
            System.err.println("Error leaving room: " + e.getMessage());
            return Map.of("error", "Failed to leave room: " + e.getMessage());
        }
    }
    
    public Map<String, Object> sendMessage(String jwt, String roomId, String message) {
        try {
            // Allow unauthenticated message sending for development
            boolean isAuthenticated = false;
            User user = null;
            if (jwt != null && !jwt.trim().isEmpty()) {
                try {
                    isAuthenticated = authService.verifyJwt(jwt);
                    if (isAuthenticated) {
                        user = authService.getUserFromJwt(jwt);
                    }
                } catch (Exception e) {
                    System.err.println("JWT verification failed: " + e.getMessage());
                }
            }

            // For development: allow unauthenticated users to send messages
            if (!isAuthenticated || user == null) {
                // Create a guest user in the database for unauthenticated sending
                UUID guestUserId = UUID.randomUUID();
                Map<String, Object> guestUser = new HashMap<>();
                guestUser.put("id", guestUserId.toString());
                guestUser.put("name", "Guest User");
                guestUser.put("email", "guest-" + guestUserId.toString().substring(0, 8) + "@example.com");

                String guestJson = objectMapper.writeValueAsString(guestUser);
                RequestBody guestBody = RequestBody.create(
                        guestJson, MediaType.get("application/json; charset=utf-8"));

                Request guestRequest = new Request.Builder()
                        .url(supabaseUrl + "/rest/v1/users")
                        .post(guestBody)
                        .addHeader("apikey", supabaseAnonKey)
                        .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                        .addHeader("Content-Type", "application/json")
                        .addHeader("Prefer", "return=minimal")
                        .build();

                try (Response guestResponse = httpClient.newCall(guestRequest).execute()) {
                    if (guestResponse.isSuccessful()) {
                        System.out.println("Created guest user: " + guestUserId);
                        user = new User();
                        user.setId(guestUserId);
                        user.setName("Guest User");
                        user.setEmail(guestUser.get("email").toString());
                    } else {
                        System.err.println("Failed to create guest user: " + guestResponse.message());
                        return Map.of("error", "Failed to create guest user");
                    }
                } catch (Exception e) {
                    System.err.println("Exception creating guest user: " + e.getMessage());
                    return Map.of("error", "Failed to create guest user: " + e.getMessage());
                }
            }


            // For database rooms, proceed with normal Supabase insertion
            Map<String, Object> messageData = new HashMap<>();
            messageData.put("room_id", roomId);
            messageData.put("sender_id", user.getId().toString());
            messageData.put("content", message);
            messageData.put("timestamp", LocalDateTime.now().toString());

            String json = objectMapper.writeValueAsString(messageData);
            RequestBody body = RequestBody.create(
                    json, MediaType.get("application/json; charset=utf-8"));

            Request request = new Request.Builder()
                    .url(supabaseUrl + "/rest/v1/messages")
                    .post(body)
                    .addHeader("apikey", supabaseAnonKey)
                    .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                    .addHeader("Content-Type", "application/json")
                    .addHeader("Prefer", "return=representation")
                    .build();

            try (Response response = httpClient.newCall(request).execute()) {
                System.out.println("=== SEND MESSAGE REQUEST ===");
                System.out.println("URL: " + supabaseUrl + "/rest/v1/messages");
                System.out.println("Message data: " + messageData);

                if (response.isSuccessful() && response.body() != null) {
                    String responseBody = response.body().string();
                    System.out.println("Supabase send message response: " + responseBody);
                    Map<String, Object>[] messages = objectMapper.readValue(responseBody, new TypeReference<Map<String, Object>[]>() {});
                    if (messages.length > 0) {
                        return Map.of("success", true, "message", messages[0]);
                    }
                } else {
                    String errorBody = response.body() != null ? response.body().string() : "No response body";
                    System.err.println("Supabase send message failed: " + response.code() + " " + response.message());
                    System.err.println("Error response: " + errorBody);
                }
                return Map.of("error", "Failed to send message");
            }
        } catch (Exception e) {
            System.err.println("Error sending message: " + e.getMessage());
            return Map.of("error", "Failed to send message: " + e.getMessage());
        }
    }

    public Map<String, Object> getRoomMessages(String jwt, String roomId) {
        try {
            // Allow unauthenticated access for message viewing
            boolean isAuthenticated = false;
            if (jwt != null && !jwt.trim().isEmpty()) {
                try {
                    isAuthenticated = authService.verifyJwt(jwt);
                } catch (Exception e) {
                    System.out.println("JWT verification failed for message viewing: " + e.getMessage());
                }
            }

            // Fetch messages from Supabase
            Request request = new Request.Builder()
                    .url(supabaseUrl + "/rest/v1/messages?room_id=eq." + roomId + "&select=*,users(id,name,email)&order=timestamp.asc")
                    .addHeader("apikey", supabaseAnonKey)
                    .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                    .build();

            try (Response response = httpClient.newCall(request).execute()) {
                if (response.isSuccessful() && response.body() != null) {
                    String responseBody = response.body().string();
                    Map<String, Object>[] messages = objectMapper.readValue(responseBody, new TypeReference<Map<String, Object>[]>() {});

                    // Transform messages to include user data
                    for (Map<String, Object> message : messages) {
                        Map<String, Object> user = (Map<String, Object>) message.get("users");
                        if (user != null) {
                            message.put("user", user);
                        } else {
                            // Fallback for messages without user data
                            message.put("user", Map.of(
                                "id", message.get("sender_id"),
                                "name", "User",
                                "email", "user@example.com"
                            ));
                        }
                        message.remove("users"); // Remove the nested users object
                    }

                    return Map.of("success", true, "messages", messages);
                } else {
                    String errorBody = response.body() != null ? response.body().string() : "No response body";
                    System.err.println("Supabase get messages failed: " + response.code() + " " + response.message());
                    System.err.println("Error response: " + errorBody);
                    return Map.of("error", "Failed to fetch messages");
                }
            }
        } catch (Exception e) {
            System.err.println("Error getting room messages: " + e.getMessage());
            return Map.of("error", "Failed to get room messages: " + e.getMessage());
        }
    }
}
