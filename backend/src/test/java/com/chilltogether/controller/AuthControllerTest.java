package com.chilltogether.controller;

import com.chilltogether.config.JwtConfig;
import com.chilltogether.service.AuthService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.HashMap;
import java.util.Map;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(AuthController.class)
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private AuthService authService;

    @MockBean
    private JwtConfig jwtConfig;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void requestOtp_ValidEmail_ReturnsSuccess() throws Exception {
        // Given
        when(authService.requestOtp("test@example.com", null)).thenReturn(true);

        Map<String, String> requestBody = new HashMap<>();
        requestBody.put("email", "test@example.com");

        // When & Then
        mockMvc.perform(post("/auth/request-otp")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(requestBody)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("OTP sent successfully"));
    }

    @Test
    void requestOtp_InvalidRequest_ReturnsBadRequest() throws Exception {
        // Given
        Map<String, String> requestBody = new HashMap<>();
        // Empty request body

        // When & Then
        mockMvc.perform(post("/auth/request-otp")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(requestBody)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void requestOtp_FailedToSend_ReturnsBadRequest() throws Exception {
        // Given
        when(authService.requestOtp("test@example.com", null)).thenReturn(false);

        Map<String, String> requestBody = new HashMap<>();
        requestBody.put("email", "test@example.com");

        // When & Then
        mockMvc.perform(post("/auth/request-otp")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(requestBody)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Failed to send OTP"));
    }

    @Test
    void verifyOtp_ValidToken_ReturnsJwtToken() throws Exception {
        // Given
        Map<String, Object> otpResult = new HashMap<>();
        Map<String, Object> user = new HashMap<>();
        user.put("id", "12345678-1234-1234-1234-123456789012");
        user.put("email", "test@example.com");
        otpResult.put("user", user);

        when(authService.verifyOtp("test@example.com", null, "123456")).thenReturn(otpResult);
        when(jwtConfig.generateToken(anyString(), anyString(), anyString(), anyString()))
            .thenReturn("test-jwt-token");

        Map<String, String> requestBody = new HashMap<>();
        requestBody.put("email", "test@example.com");
        requestBody.put("token", "123456");

        // When & Then
        mockMvc.perform(post("/auth/verify-otp")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(requestBody)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.access_token").value("test-jwt-token"))
                .andExpect(jsonPath("$.token_type").value("Bearer"))
                .andExpect(jsonPath("$.expires_in").value(86400));
    }

    @Test
    void verifyOtp_InvalidOtp_ReturnsBadRequest() throws Exception {
        // Given
        Map<String, Object> errorResult = new HashMap<>();
        errorResult.put("error", "Invalid OTP");

        when(authService.verifyOtp("test@example.com", null, "wrong-otp")).thenReturn(errorResult);

        Map<String, String> requestBody = new HashMap<>();
        requestBody.put("email", "test@example.com");
        requestBody.put("token", "wrong-otp");

        // When & Then
        mockMvc.perform(post("/auth/verify-otp")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(requestBody)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Invalid OTP"));
    }

    @Test
    void verifyOtp_MissingToken_ReturnsBadRequest() throws Exception {
        // Given
        Map<String, String> requestBody = new HashMap<>();
        requestBody.put("email", "test@example.com");
        // Missing token

        // When & Then
        mockMvc.perform(post("/auth/verify-otp")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(requestBody)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void verifyJwt_ValidToken_ReturnsValid() throws Exception {
        // Given
        when(authService.verifyJwt("Bearer valid-token")).thenReturn(true);

        // When & Then
        mockMvc.perform(post("/auth/verify")
                .header("Authorization", "Bearer valid-token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.valid").value(true))
                .andExpect(jsonPath("$.message").value("JWT valid"));
    }

    @Test
    void verifyJwt_InvalidToken_ReturnsInvalid() throws Exception {
        // Given
        when(authService.verifyJwt("Bearer invalid-token")).thenReturn(false);

        // When & Then
        mockMvc.perform(post("/auth/verify")
                .header("Authorization", "Bearer invalid-token"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.valid").value(false))
                .andExpect(jsonPath("$.message").value("Invalid JWT"));
    }

    @Test
    void verifyJwt_MissingToken_ReturnsInvalid() throws Exception {
        // Given
        when(authService.verifyJwt(null)).thenReturn(false);

        // When & Then
        mockMvc.perform(post("/auth/verify"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.valid").value(false))
                .andExpect(jsonPath("$.message").value("JWT verification failed"));
    }

    @Test
    void getCurrentUser_ValidToken_ReturnsUser() throws Exception {
        // Given
        when(authService.verifyJwt("Bearer valid-token")).thenReturn(true);
        when(authService.getUserFromJwt("Bearer valid-token")).thenReturn(createTestUser());

        // When & Then
        mockMvc.perform(get("/auth/me")
                .header("Authorization", "Bearer valid-token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("test@example.com"))
                .andExpect(jsonPath("$.name").value("Test User"));
    }

    @Test
    void getCurrentUser_InvalidToken_ReturnsUnauthorized() throws Exception {
        // Given
        when(authService.verifyJwt("Bearer invalid-token")).thenReturn(false);

        // When & Then
        mockMvc.perform(get("/auth/me")
                .header("Authorization", "Bearer invalid-token"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void updateStatus_ValidRequest_ReturnsSuccess() throws Exception {
        // Given
        when(authService.verifyJwt("Bearer valid-token")).thenReturn(true);
        when(authService.getUserFromJwt("Bearer valid-token")).thenReturn(createTestUser());

        Map<String, Boolean> requestBody = new HashMap<>();
        requestBody.put("isOnline", true);

        // When & Then
        mockMvc.perform(post("/auth/status")
                .header("Authorization", "Bearer valid-token")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(requestBody)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Status updated successfully"));
    }

    @Test
    void updateStatus_InvalidToken_ReturnsUnauthorized() throws Exception {
        // Given
        when(authService.verifyJwt("Bearer invalid-token")).thenReturn(false);

        Map<String, Boolean> requestBody = new HashMap<>();
        requestBody.put("isOnline", true);

        // When & Then
        mockMvc.perform(post("/auth/status")
                .header("Authorization", "Bearer invalid-token")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(requestBody)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void health_ReturnsHealthy() throws Exception {
        // When & Then
        mockMvc.perform(get("/auth/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("healthy"))
                .andExpect(jsonPath("$.service").value("auth"));
    }

    private com.chilltogether.model.User createTestUser() {
        com.chilltogether.model.User user = new com.chilltogether.model.User();
        user.setId(java.util.UUID.randomUUID());
        user.setEmail("test@example.com");
        user.setName("Test User");
        user.setPhone("+1234567890");
        return user;
    }
}