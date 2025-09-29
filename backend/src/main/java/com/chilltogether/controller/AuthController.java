package com.chilltogether.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import com.chilltogether.service.AuthService;
import com.chilltogether.model.User;
import com.chilltogether.config.JwtConfig;

import java.util.Map;
import java.util.HashMap;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;

@RestController
@RequestMapping("/auth")
public class AuthController extends BaseController {
    
    @Autowired
    private AuthService authService;

    @Autowired
    private JwtConfig jwtConfig;

    @PostMapping("/request-otp")
    public ResponseEntity<?> requestOtp(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");
            String phone = request.get("phone");
            
            if ((email == null || email.trim().isEmpty()) &&
                (phone == null || phone.trim().isEmpty())) {
                return badRequest("Email or phone is required");
            }
            
            boolean success = authService.requestOtp(email, phone);
            
            if (success) {
                return ResponseEntity.ok()
                    .body(Map.of("message", "OTP sent successfully"));
            } else {
                return badRequest("Failed to send OTP");
            }
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body(Map.of("error", "Internal server error: " + e.getMessage()));
        }
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyOtp(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");
            String phone = request.get("phone");
            String token = request.get("token");

            if (token == null || token.trim().isEmpty()) {
                return badRequest("OTP token is required");
            }

            Map<String, Object> result = authService.verifyOtp(email, phone, token);

            if (result.containsKey("error")) {
                return ResponseEntity.badRequest().body(result);
            } else {
                // Extract user information from Supabase response
                @SuppressWarnings("unchecked")
                Map<String, Object> user = (Map<String, Object>) result.get("user");
                if (user == null) {
                    return badRequest("Invalid user data from authentication");
                }

                String userId = (String) user.get("id");
                String userEmail = email != null ? email : (String) user.get("email");
                String userPhone = phone != null ? phone : (String) user.get("phone");

                // Try multiple sources for user name
                String userName = null;
                if (user.get("user_metadata") instanceof Map) {
                    @SuppressWarnings("unchecked")
                    Map<String, Object> userMetadata = (Map<String, Object>) user.get("user_metadata");
                    userName = (String) userMetadata.get("name");
                }
                if (userName == null) {
                    userName = (String) user.get("name");
                }
                if (userName == null) {
                    userName = userEmail != null ? userEmail.split("@")[0] : "User";
                }

                // Ensure we have required fields
                if (userId == null) {
                    return badRequest("User ID not found");
                }
                if (userEmail == null) {
                    return badRequest("User email not found");
                }

                // Generate backend JWT token
                String jwtToken = jwtConfig.generateToken(userId, userEmail, userName, userPhone);

                // Return backend JWT token to frontend
                Map<String, Object> response = new HashMap<>();
                response.put("access_token", jwtToken);
                response.put("token_type", "Bearer");
                response.put("expires_in", 86400); // 24 hours

                return ResponseEntity.ok(response);
            }
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body(Map.of("error", "Internal server error: " + e.getMessage()));
        }
    }

    @PostMapping("/verify")
    public ResponseEntity<?> verifyJwt(@RequestHeader("Authorization") String jwt) {
        try {
            boolean valid = authService.verifyJwt(jwt);
            if (valid) {
                return ResponseEntity.ok()
                    .body(Map.of("valid", true, "message", "JWT valid"));
            } else {
                return ResponseEntity.status(401)
                    .body(Map.of("valid", false, "message", "Invalid JWT"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(401)
                .body(Map.of("valid", false, "message", "JWT verification failed"));
        }
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(@RequestHeader("Authorization") String jwt) {
        try {
            if (!authService.verifyJwt(jwt)) {
                return unauthorized("Invalid or expired token");
            }

            User user = authService.getUserFromJwt(jwt);
            if (user != null) {
                return ok(user);
            } else {
                return notFound("User not found");
            }
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body(Map.of("error", "Failed to get user info: " + e.getMessage()));
        }
    }

    @PostMapping("/status")
    public ResponseEntity<?> updateStatus(
            @RequestHeader("Authorization") String jwt,
            @RequestBody Map<String, Boolean> request) {
        try {
            if (!authService.verifyJwt(jwt)) {
                return unauthorized("Invalid or expired token");
            }

            User user = authService.getUserFromJwt(jwt);
            if (user == null) {
                return notFound("User not found");
            }
            
            Boolean isOnline = request.get("isOnline");
            if (isOnline != null) {
                authService.updateUserStatus(user.getId().toString(), isOnline);
                return ResponseEntity.ok()
                    .body(Map.of("message", "Status updated successfully"));
            } else {
                return badRequest("isOnline field is required");
            }
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body(Map.of("error", "Failed to update status: " + e.getMessage()));
        }
    }

    @SuppressWarnings("null")
    @PostMapping("/register")
    public ResponseEntity<?> register(
            @RequestParam("email") String email,
            @RequestParam("username") String username,
            @RequestParam("password") String password,
            @RequestParam(value = "phone", required = false) String phone,
            @RequestParam("dateOfBirth") String dateOfBirth,
            @RequestParam("otp") String otp,
            @RequestParam(value = "profilePicture", required = false) MultipartFile profilePicture) {
        try {
            // Validate required fields
            if (email == null || email.trim().isEmpty()) {
                return badRequest("Email is required");
            }
            if (username == null || username.trim().isEmpty()) {
                return badRequest("Username is required");
            }
            if (password == null || password.trim().isEmpty()) {
                return badRequest("Password is required");
            }
            if (dateOfBirth == null || dateOfBirth.trim().isEmpty()) {
                return badRequest("Date of birth is required");
            }
            if (otp == null || otp.trim().isEmpty()) {
                return badRequest("OTP is required");
            }

            // Validate email format
            if (!email.matches("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$")) {
                return badRequest("Invalid email format");
            }

            // Validate username format (alphanumeric, underscore, dash, 3-20 chars)
            if (!username.matches("^[a-zA-Z0-9_-]{3,20}$")) {
                return badRequest("Username must be 3-20 characters and contain only letters, numbers, underscores, and dashes");
            }

            // Validate password strength
            if (password.length() < 8 ||
                !password.matches(".*[a-z].*") ||
                !password.matches(".*[A-Z].*") ||
                !password.matches(".*[0-9].*") ||
                !password.matches(".*[^A-Za-z0-9].*")) {
                return badRequest("Password must be at least 8 characters with uppercase, lowercase, number, and special character");
            }

            // Validate date of birth
            LocalDate birthDate;
            try {
                birthDate = LocalDate.parse(dateOfBirth, DateTimeFormatter.ISO_LOCAL_DATE);
                LocalDate today = LocalDate.now();
                int age = today.getYear() - birthDate.getYear();
                if (birthDate.plusYears(age).isAfter(today)) {
                    age--; // Adjust if birthday hasn't occurred this year
                }
                if (age < 13) {
                    return badRequest("You must be at least 13 years old to register");
                }
            } catch (DateTimeParseException e) {
                return badRequest("Invalid date format. Use YYYY-MM-DD");
            }

            // Validate profile picture if provided
            String profilePictureUrl = null;
            if (profilePicture != null && !profilePicture.isEmpty()) {
                if (profilePicture.getSize() > 5 * 1024 * 1024) { // 5MB limit
                    return badRequest("Profile picture must be less than 5MB");
                }
                if (!profilePicture.getContentType().startsWith("image/")) {
                    return badRequest("Profile picture must be an image file");
                }
                // In a real implementation, you'd upload to cloud storage here
                // For now, we'll just store the filename
                profilePictureUrl = "uploaded_" + System.currentTimeMillis() + "_" + profilePicture.getOriginalFilename();
            }

            // Register the user
            Map<String, Object> result = authService.registerUser(
                email.trim().toLowerCase(),
                username.trim(),
                password,
                phone != null ? phone.trim() : null,
                dateOfBirth,
                profilePictureUrl,
                otp
            );

            if (result.containsKey("error")) {
                return badRequest((String) result.get("error"));
            }

            // Generate JWT token for the new user
            String userId = (String) result.get("userId");
            String jwtToken = jwtConfig.generateToken(userId, email, username, phone);

            // Return success response with JWT token
            Map<String, Object> response = new HashMap<>();
            response.put("access_token", jwtToken);
            response.put("token_type", "Bearer");
            response.put("expires_in", 86400); // 24 hours
            response.put("message", "Account created successfully");

            return ok(response);

        } catch (Exception e) {
            return internalServerError("Registration failed: " + e.getMessage());
        }
    }

    @GetMapping("/health")
    public ResponseEntity<?> health() {
        return ok(Map.of("status", "healthy", "service", "auth"));
    }
}
