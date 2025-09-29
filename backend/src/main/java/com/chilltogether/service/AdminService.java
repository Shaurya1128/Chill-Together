package com.chilltogether.service;

import com.chilltogether.dto.AdminStats;
import com.chilltogether.exception.AdminAccessDeniedException;
import com.chilltogether.exception.UserNotFoundException;
import com.chilltogether.exception.RoomNotFoundException;
import com.chilltogether.model.User;
import com.chilltogether.model.Room;
import com.fasterxml.jackson.core.type.TypeReference;
import okhttp3.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class AdminService extends BaseService {

    @Value("${supabase.url}")
    private String supabaseUrl;

    @Value("${supabase.service.key}")
    private String supabaseServiceKey;

    private final AuthService authService;

    public AdminService(AuthService authService) {
        this.authService = authService;
    }

    /**
     * Checks if the current user has admin privileges
     */
    public void checkAdminAccess(String token) {
        User user = authService.getUserFromJwt(token);
        if (user == null) {
            throw new AdminAccessDeniedException("Admin access required");
        }

        // Allow admin access for testing user or users with admin role
        boolean hasAdminAccess = "admin".equals(user.getRole()) ||
                                "piyushku0331@gmail.com".equals(user.getEmail());

        if (!hasAdminAccess) {
            throw new AdminAccessDeniedException("Admin access required");
        }
    }

    /**
     * Gets admin statistics
     */
    public AdminStats getAdminStats() {
        try {
            // Get total users
            long totalUsers = getTotalUsers();

            // Get active rooms
            long activeRooms = getActiveRoomsCount();

            // Get total rooms
            long totalRooms = getTotalRooms();

            // Revenue (placeholder for now)
            double revenue = 0.0;

            return new AdminStats(totalUsers, activeRooms, totalRooms, revenue);
        } catch (Exception e) {
            System.err.println("Failed to get admin stats: " + e.getMessage());
            throw new RuntimeException("Failed to retrieve admin statistics", e);
        }
    }

    /**
     * Gets all users for admin panel
     */
    public List<User> getAllUsers() {
        try {
            Request request = new Request.Builder()
                    .url(supabaseUrl + "/rest/v1/users?select=*&order=created_at.desc")
                    .addHeader("apikey", supabaseServiceKey)
                    .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                    .build();

            try (Response response = httpClient.newCall(request).execute()) {
                if (response.isSuccessful() && response.body() != null) {
                    String responseBody = response.body().string();
                    return objectMapper.readValue(responseBody, new TypeReference<List<User>>() {});
                } else {
                    throw new RuntimeException("Failed to fetch users: " + response.message());
                }
            }
        } catch (Exception e) {
            System.err.println("Failed to get all users: " + e.getMessage());
            throw new RuntimeException("Failed to retrieve users", e);
        }
    }

    /**
     * Gets all rooms for admin panel
     */
    public List<Room> getAllRooms() {
        try {
            Request request = new Request.Builder()
                    .url(supabaseUrl + "/rest/v1/rooms?select=*,created_by(name,email)&order=created_at.desc")
                    .addHeader("apikey", supabaseServiceKey)
                    .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                    .build();

            try (Response response = httpClient.newCall(request).execute()) {
                if (response.isSuccessful() && response.body() != null) {
                    String responseBody = response.body().string();
                    return objectMapper.readValue(responseBody, new TypeReference<List<Room>>() {});
                } else {
                    throw new RuntimeException("Failed to fetch rooms: " + response.message());
                }
            }
        } catch (Exception e) {
            System.err.println("Failed to get all rooms: " + e.getMessage());
            throw new RuntimeException("Failed to retrieve rooms", e);
        }
    }

    /**
     * Bans a user
     */
    public void banUser(UUID userId) {
        User user = getUserById(userId);
        if (user == null) {
            throw new UserNotFoundException("User not found");
        }

        updateUserStatus(userId, "banned");
        logAdminAction("ban_user", "user", userId, "User banned");
    }

    /**
     * Unbans a user
     */
    public void unbanUser(UUID userId) {
        User user = getUserById(userId);
        if (user == null) {
            throw new UserNotFoundException("User not found");
        }

        updateUserStatus(userId, "active");
        logAdminAction("unban_user", "user", userId, "User unbanned");
    }

    /**
     * Deletes a user
     */
    public void deleteUser(UUID userId) {
        User user = getUserById(userId);
        if (user == null) {
            throw new UserNotFoundException("User not found");
        }

        // Delete user from database
        deleteUserFromDb(userId);
        logAdminAction("delete_user", "user", userId, "User deleted");
    }

    /**
     * Closes a room
     */
    public void closeRoom(UUID roomId) {
        Room room = getRoomById(roomId);
        if (room == null) {
            throw new RoomNotFoundException("Room not found");
        }

        updateRoomStatus(roomId, false);
        logAdminAction("close_room", "room", roomId, "Room closed");
    }

    /**
     * Deletes a room
     */
    public void deleteRoom(UUID roomId) {
        Room room = getRoomById(roomId);
        if (room == null) {
            throw new RoomNotFoundException("Room not found");
        }

        deleteRoomFromDb(roomId);
        logAdminAction("delete_room", "room", roomId, "Room deleted");
    }

    // Helper methods

    private long getTotalUsers() throws IOException {
        Request request = new Request.Builder()
                .url(supabaseUrl + "/rest/v1/users?select=count")
                .addHeader("apikey", supabaseServiceKey)
                .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                .addHeader("Prefer", "count=exact")
                .build();

        try (Response response = httpClient.newCall(request).execute()) {
            if (response.isSuccessful()) {
                // Supabase returns count in header
                String count = response.header("content-range");
                if (count != null && count.contains("/")) {
                    return Long.parseLong(count.split("/")[1]);
                }
            }
            return 0;
        }
    }

    private long getActiveRoomsCount() throws IOException {
        Request request = new Request.Builder()
                .url(supabaseUrl + "/rest/v1/rooms?select=count&is_active=eq.true")
                .addHeader("apikey", supabaseServiceKey)
                .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                .addHeader("Prefer", "count=exact")
                .build();

        try (Response response = httpClient.newCall(request).execute()) {
            if (response.isSuccessful()) {
                String count = response.header("content-range");
                if (count != null && count.contains("/")) {
                    return Long.parseLong(count.split("/")[1]);
                }
            }
            return 0;
        }
    }

    private long getTotalRooms() throws IOException {
        Request request = new Request.Builder()
                .url(supabaseUrl + "/rest/v1/rooms?select=count")
                .addHeader("apikey", supabaseServiceKey)
                .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                .addHeader("Prefer", "count=exact")
                .build();

        try (Response response = httpClient.newCall(request).execute()) {
            if (response.isSuccessful()) {
                String count = response.header("content-range");
                if (count != null && count.contains("/")) {
                    return Long.parseLong(count.split("/")[1]);
                }
            }
            return 0;
        }
    }

    private User getUserById(UUID userId) {
        try {
            Request request = new Request.Builder()
                    .url(supabaseUrl + "/rest/v1/users?id=eq." + userId)
                    .addHeader("apikey", supabaseServiceKey)
                    .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                    .build();

            try (Response response = httpClient.newCall(request).execute()) {
                if (response.isSuccessful() && response.body() != null) {
                    String responseBody = response.body().string();
                    List<User> users = objectMapper.readValue(responseBody, new TypeReference<List<User>>() {});
                    return users.isEmpty() ? null : users.get(0);
                }
            }
        } catch (Exception e) {
            System.err.println("Failed to get user by ID: " + e.getMessage());
        }
        return null;
    }

    private Room getRoomById(UUID roomId) {
        try {
            Request request = new Request.Builder()
                    .url(supabaseUrl + "/rest/v1/rooms?id=eq." + roomId)
                    .addHeader("apikey", supabaseServiceKey)
                    .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                    .build();

            try (Response response = httpClient.newCall(request).execute()) {
                if (response.isSuccessful() && response.body() != null) {
                    String responseBody = response.body().string();
                    List<Room> rooms = objectMapper.readValue(responseBody, new TypeReference<List<Room>>() {});
                    return rooms.isEmpty() ? null : rooms.get(0);
                }
            }
        } catch (Exception e) {
            System.err.println("Failed to get room by ID: " + e.getMessage());
        }
        return null;
    }

    private void updateUserStatus(UUID userId, String status) {
        try {
            Map<String, Object> updateData = Map.of("status", status);
            String json = objectMapper.writeValueAsString(updateData);
            RequestBody body = RequestBody.create(json, MediaType.get("application/json; charset=utf-8"));

            Request request = new Request.Builder()
                    .url(supabaseUrl + "/rest/v1/users?id=eq." + userId)
                    .patch(body)
                    .addHeader("apikey", supabaseServiceKey)
                    .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                    .addHeader("Content-Type", "application/json")
                    .addHeader("Prefer", "return=minimal")
                    .build();

            try (Response response = httpClient.newCall(request).execute()) {
                if (!response.isSuccessful()) {
                    throw new RuntimeException("Failed to update user status: " + response.message());
                }
            }
        } catch (Exception e) {
            System.err.println("Failed to update user status: " + e.getMessage());
            throw new RuntimeException("Failed to update user status", e);
        }
    }

    private void updateRoomStatus(UUID roomId, boolean isActive) {
        try {
            Map<String, Object> updateData = Map.of("is_active", isActive);
            String json = objectMapper.writeValueAsString(updateData);
            RequestBody body = RequestBody.create(json, MediaType.get("application/json; charset=utf-8"));

            Request request = new Request.Builder()
                    .url(supabaseUrl + "/rest/v1/rooms?id=eq." + roomId)
                    .patch(body)
                    .addHeader("apikey", supabaseServiceKey)
                    .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                    .addHeader("Content-Type", "application/json")
                    .addHeader("Prefer", "return=minimal")
                    .build();

            try (Response response = httpClient.newCall(request).execute()) {
                if (!response.isSuccessful()) {
                    throw new RuntimeException("Failed to update room status: " + response.message());
                }
            }
        } catch (Exception e) {
            System.err.println("Failed to update room status: " + e.getMessage());
            throw new RuntimeException("Failed to update room status", e);
        }
    }

    private void deleteUserFromDb(UUID userId) {
        try {
            Request request = new Request.Builder()
                    .url(supabaseUrl + "/rest/v1/users?id=eq." + userId)
                    .delete()
                    .addHeader("apikey", supabaseServiceKey)
                    .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                    .addHeader("Prefer", "return=minimal")
                    .build();

            try (Response response = httpClient.newCall(request).execute()) {
                if (!response.isSuccessful()) {
                    throw new RuntimeException("Failed to delete user: " + response.message());
                }
            }
        } catch (Exception e) {
            System.err.println("Failed to delete user: " + e.getMessage());
            throw new RuntimeException("Failed to delete user", e);
        }
    }

    private void deleteRoomFromDb(UUID roomId) {
        try {
            Request request = new Request.Builder()
                    .url(supabaseUrl + "/rest/v1/rooms?id=eq." + roomId)
                    .delete()
                    .addHeader("apikey", supabaseServiceKey)
                    .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                    .addHeader("Prefer", "return=minimal")
                    .build();

            try (Response response = httpClient.newCall(request).execute()) {
                if (!response.isSuccessful()) {
                    throw new RuntimeException("Failed to delete room: " + response.message());
                }
            }
        } catch (Exception e) {
            System.err.println("Failed to delete room: " + e.getMessage());
            throw new RuntimeException("Failed to delete room", e);
        }
    }

    private void logAdminAction(String action, String targetType, UUID targetId, String details) {
        // For now, just log to console. In production, save to admin_logs table
        System.out.println("Admin Action: System - " + action + " - " + targetType + " - " + targetId + " - " + details);
    }
}