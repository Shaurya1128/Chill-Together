package com.chilltogether.service;

import okhttp3.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import com.fasterxml.jackson.core.type.TypeReference;
import com.chilltogether.config.JwtConfig;
import com.chilltogether.model.User;

import java.util.UUID;
import java.util.Map;
import java.util.HashMap;
import java.util.Date;

@Service
public class AuthService extends BaseService {

    @Autowired
    private JwtConfig jwtConfig;

    @Value("${supabase.url}")
    private String supabaseUrl;

    @Value("${supabase.anon.key}")
    private String supabaseAnonKey;

    @Value("${supabase.service.key}")
    private String supabaseServiceKey;
    
    public boolean verifyJwt(String token) {
        try {
            if (token == null || token.trim().isEmpty()) {
                return false;
            }

            if (token.startsWith("Bearer ")) {
                token = token.substring(7);
            }

            // Use JwtConfig to properly validate the token
            return jwtConfig.validateToken(token);
        } catch (Exception e) {
            System.err.println("JWT verification failed: " + e.getMessage());
            return false;
        }
    }
    
    public User getUserFromJwt(String token) {
        try {
            if (token == null || token.trim().isEmpty()) {
                return null;
            }

            if (token.startsWith("Bearer ")) {
                token = token.substring(7);
            }

            // Use JwtConfig to extract user information from backend JWT
            if (jwtConfig.validateToken(token)) {
                String userId = jwtConfig.getUsernameFromToken(token);
                String email = jwtConfig.getEmailFromToken(token);
                String name = jwtConfig.getNameFromToken(token);
                String phone = jwtConfig.getPhoneFromToken(token);

                User user = new User();
                if (userId != null) {
                    user.setId(UUID.fromString(userId));
                }
                user.setEmail(email != null ? email : "user@example.com");
                user.setName(name != null ? name : "User");
                user.setPhone(phone != null ? phone : "");

                // Get additional user info from database
                User dbUser = getUserProfile(user.getId().toString());
                if (dbUser != null) {
                    // Update with database info if available
                    user.setName(dbUser.getName() != null ? dbUser.getName() : user.getName());
                    user.setPhone(dbUser.getPhone() != null ? dbUser.getPhone() : user.getPhone());
                    user.setRole(dbUser.getRole());
                }

                return user;
            }

            return null;
        } catch (Exception e) {
            System.err.println("Failed to extract user from JWT: " + e.getMessage());
            return null;
        }
    }
    
    public Map<String, Object> verifyOtp(String email, String phone, String token) {
        try {
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("token", token);
            requestBody.put("type", email != null ? "email" : "sms");
            
            if (email != null) {
                requestBody.put("email", email);
            } else if (phone != null) {
                requestBody.put("phone", phone);
            }
            
            String json = objectMapper.writeValueAsString(requestBody);
            RequestBody body = RequestBody.create(
                    json, MediaType.get("application/json; charset=utf-8"));
            
            Request request = new Request.Builder()
                    .url(supabaseUrl + "/auth/v1/verify")
                    .post(body)
                    .addHeader("apikey", supabaseAnonKey)
                    .addHeader("Content-Type", "application/json")
                    .build();
            
            try (Response response = httpClient.newCall(request).execute()) {
                if (response.isSuccessful() && response.body() != null) {
                    String responseBody = response.body().string();
                    return objectMapper.readValue(responseBody, new TypeReference<Map<String, Object>>() {});
                } else {
                    Map<String, Object> error = new HashMap<>();
                    error.put("error", "Invalid OTP or verification failed");
                    return error;
                }
            }
        } catch (Exception e) {
            System.err.println("OTP verification failed: " + e.getMessage());
            Map<String, Object> error = new HashMap<>();
            error.put("error", "OTP verification failed: " + e.getMessage());
            return error;
        }
    }
    
    public boolean requestOtp(String email, String phone) {
        try {
            Map<String, Object> requestBody = new HashMap<>();
            
            if (email != null) {
                requestBody.put("email", email);
            } else if (phone != null) {
                requestBody.put("phone", phone);
            } else {
                return false;
            }
            
            String json = objectMapper.writeValueAsString(requestBody);
            RequestBody body = RequestBody.create(
                    json, MediaType.get("application/json; charset=utf-8"));
            
            Request request = new Request.Builder()
                    .url(supabaseUrl + "/auth/v1/otp")
                    .post(body)
                    .addHeader("apikey", supabaseAnonKey)
                    .addHeader("Content-Type", "application/json")
                    .build();
            
            try (Response response = httpClient.newCall(request).execute()) {
                return response.isSuccessful();
            }
        } catch (Exception e) {
            System.err.println("OTP request failed: " + e.getMessage());
            return false;
        }
    }
    
    public User getUserProfile(String userId) {
        try {
            System.out.println("Fetching user profile for ID: " + userId);
            Request request = new Request.Builder()
                    .url(supabaseUrl + "/rest/v1/users?id=eq." + userId)
                    .addHeader("apikey", supabaseAnonKey)
                    .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                    .build();

            try (Response response = httpClient.newCall(request).execute()) {
                if (response.isSuccessful() && response.body() != null) {
                    String responseBody = response.body().string();
                    System.out.println("User profile response: " + responseBody);
                    User[] users = objectMapper.readValue(responseBody, new TypeReference<User[]>() {});
                    if (users.length > 0) {
                        System.out.println("Found user: " + users[0].getEmail());
                        return users[0];
                    } else {
                        System.out.println("No user found with ID: " + userId);
                        return null;
                    }
                } else {
                    System.out.println("Failed to fetch user profile. Response code: " + response.code());
                    if (response.body() != null) {
                        System.out.println("Error response: " + response.body().string());
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("Failed to fetch user profile: " + e.getMessage());
            e.printStackTrace();
        }
        return null;
    }
    
    public void updateUserStatus(String userId, boolean isOnline) {
        try {
            Map<String, Object> updateData = new HashMap<>();
            updateData.put("is_online", isOnline);
            updateData.put("last_active_at", new Date().toInstant().toString());

            String json = objectMapper.writeValueAsString(updateData);
            RequestBody body = RequestBody.create(
                    json, MediaType.get("application/json; charset=utf-8"));

            Request request = new Request.Builder()
                    .url(supabaseUrl + "/rest/v1/users?id=eq." + userId)
                    .patch(body)
                    .addHeader("apikey", supabaseAnonKey)
                    .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                    .addHeader("Content-Type", "application/json")
                    .addHeader("Prefer", "return=minimal")
                    .build();

            try (Response response = httpClient.newCall(request).execute()) {
                if (!response.isSuccessful()) {
                    System.err.println("Failed to update user status: " + response.message());
                }
            }
        } catch (Exception e) {
            System.err.println("Failed to update user status: " + e.getMessage());
        }
    }

    /**
     * Ensures a user exists in the database, creating them if they don't exist
     */
    private void ensureUserInDatabase(User user) {
        try {
            // First, try to get the user to see if they exist
            User existingUser = getUserProfile(user.getId().toString());

            if (existingUser == null) {
                // User doesn't exist, create them
                System.out.println("Creating new user in database: " + user.getEmail());
                createUserInDatabase(user);
            } else {
                // User exists, update their information if needed
                System.out.println("User already exists in database: " + user.getEmail());
                updateUserInDatabase(user);
            }
        } catch (Exception e) {
            System.err.println("Failed to ensure user in database: " + e.getMessage());
            e.printStackTrace();
        }
    }

    /**
     * Creates a new user in the database
     */
    private void createUserInDatabase(User user) {
        try {
            Map<String, Object> userData = new HashMap<>();
            userData.put("id", user.getId().toString());
            userData.put("email", user.getEmail());
            userData.put("name", user.getName());
            userData.put("phone", user.getPhone() != null ? user.getPhone() : "");
            userData.put("status", "online");
            userData.put("is_online", true);

            String json = objectMapper.writeValueAsString(userData);
            RequestBody body = RequestBody.create(
                    json, MediaType.get("application/json; charset=utf-8"));

            Request request = new Request.Builder()
                    .url(supabaseUrl + "/rest/v1/users")
                    .post(body)
                    .addHeader("apikey", supabaseAnonKey)
                    .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                    .addHeader("Content-Type", "application/json")
                    .addHeader("Prefer", "return=minimal")
                    .build();

            try (Response response = httpClient.newCall(request).execute()) {
                if (response.isSuccessful()) {
                    System.out.println("Successfully created user in database: " + user.getEmail());
                } else {
                    System.err.println("Failed to create user in database: " + response.message());
                    if (response.body() != null) {
                        System.err.println("Response body: " + response.body().string());
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("Exception creating user in database: " + e.getMessage());
            e.printStackTrace();
        }
    }

    /**
     * Updates an existing user in the database
     */
    private void updateUserInDatabase(User user) {
        try {
            Map<String, Object> userData = new HashMap<>();
            userData.put("email", user.getEmail());
            userData.put("name", user.getName());
            userData.put("phone", user.getPhone() != null ? user.getPhone() : "");
            userData.put("status", "online");
            userData.put("is_online", true);
            userData.put("last_active_at", new Date().toInstant().toString());

            String json = objectMapper.writeValueAsString(userData);
            RequestBody body = RequestBody.create(
                    json, MediaType.get("application/json; charset=utf-8"));

            Request request = new Request.Builder()
                    .url(supabaseUrl + "/rest/v1/users?id=eq." + user.getId().toString())
                    .patch(body)
                    .addHeader("apikey", supabaseAnonKey)
                    .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                    .addHeader("Content-Type", "application/json")
                    .addHeader("Prefer", "return=minimal")
                    .build();

            try (Response response = httpClient.newCall(request).execute()) {
                if (response.isSuccessful()) {
                    System.out.println("Successfully updated user in database: " + user.getEmail());
                } else {
                    System.err.println("Failed to update user in database: " + response.message());
                }
            }
        } catch (Exception e) {
            System.err.println("Exception updating user in database: " + e.getMessage());
            e.printStackTrace();
        }
    }

    /**
     * Registers a new user with Supabase Auth and stores additional data
     */
    public Map<String, Object> registerUser(String email, String username, String password,
                                          String phone, String dateOfBirth, String profilePictureUrl, String otp) {
        try {
            // First, verify the OTP to ensure the email is valid
            Map<String, Object> otpResult = verifyOtp(email, null, otp);
            if (otpResult.containsKey("error")) {
                return otpResult; // Return the error from OTP verification
            }

            // Extract user information from OTP verification response
            @SuppressWarnings("unchecked")
            Map<String, Object> user = (Map<String, Object>) otpResult.get("user");
            if (user == null) {
                Map<String, Object> error = new HashMap<>();
                error.put("error", "Invalid user data from OTP verification");
                return error;
            }

            String userId = (String) user.get("id");
            if (userId == null) {
                Map<String, Object> error = new HashMap<>();
                error.put("error", "User ID not found in OTP verification response");
                return error;
            }

            // Check if user already exists
            User existingUser = getUserProfile(userId);
            boolean userExists = existingUser != null;

            // Create user object with all the registration data
            User newUser = new User();
            newUser.setId(UUID.fromString(userId));
            newUser.setEmail(email);
            newUser.setName(username); // Using username as display name initially
            newUser.setPhone(phone != null ? phone : "");

            // Store additional user data in database
            Map<String, Object> userData = new HashMap<>();
            userData.put("id", userId);
            userData.put("email", email);
            userData.put("name", username);
            userData.put("username", username);
            userData.put("phone", phone != null ? phone : "");
            userData.put("date_of_birth", dateOfBirth);
            userData.put("profile_picture_url", profilePictureUrl);
            userData.put("status", "online");
            userData.put("is_online", true);
            userData.put("role", "user"); // Default role

            if (!userExists) {
                // New user - set creation timestamp
                userData.put("created_at", new Date().toInstant().toString());
            }
            userData.put("last_active_at", new Date().toInstant().toString());

            String json = objectMapper.writeValueAsString(userData);
            RequestBody body = RequestBody.create(
                    json, MediaType.get("application/json; charset=utf-8"));

            Request.Builder requestBuilder = new Request.Builder()
                    .url(userExists ? supabaseUrl + "/rest/v1/users?id=eq." + userId : supabaseUrl + "/rest/v1/users")
                    .addHeader("apikey", supabaseAnonKey)
                    .addHeader("Authorization", "Bearer " + supabaseServiceKey)
                    .addHeader("Content-Type", "application/json")
                    .addHeader("Prefer", "return=minimal");

            Request request;
            if (userExists) {
                // Update existing user
                request = requestBuilder.patch(body).build();
                System.out.println("Updating existing user: " + email);
            } else {
                // Create new user
                request = requestBuilder.post(body).build();
                System.out.println("Creating new user: " + email);
            }

            try (Response response = httpClient.newCall(request).execute()) {
                if (response.isSuccessful()) {
                    System.out.println("Successfully " + (userExists ? "updated" : "registered") + " user: " + email);

                    // Return success response with user ID
                    Map<String, Object> result = new HashMap<>();
                    result.put("userId", userId);
                    result.put("email", email);
                    result.put("username", username);
                    result.put("message", "User " + (userExists ? "updated" : "registered") + " successfully");
                    return result;
                } else {
                    System.err.println("Failed to " + (userExists ? "update" : "register") + " user in database: " + response.message());
                    if (response.body() != null) {
                        System.err.println("Response body: " + response.body().string());
                    }

                    Map<String, Object> error = new HashMap<>();
                    error.put("error", "Failed to save user data to database");
                    return error;
                }
            }
        } catch (Exception e) {
            System.err.println("Exception during user registration: " + e.getMessage());
            e.printStackTrace();

            Map<String, Object> error = new HashMap<>();
            error.put("error", "Registration failed: " + e.getMessage());
            return error;
        }
    }
}
