package com.chilltogether.config;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;

class JwtConfigTest {

    private JwtConfig jwtConfig;

    @BeforeEach
    void setUp() {
        jwtConfig = new JwtConfig();
        // Set test secret key
        ReflectionTestUtils.setField(jwtConfig, "jwtSecret", "test-jwt-secret-key-for-testing-purposes-only");
        ReflectionTestUtils.setField(jwtConfig, "jwtExpiration", 86400000L); // 24 hours
        ReflectionTestUtils.setField(jwtConfig, "jwtRefreshExpiration", 604800000L); // 7 days
    }

    @Test
    void generateToken_ValidParameters_ReturnsToken() {
        // Given
        String userId = "12345678-1234-1234-1234-123456789012";
        String email = "test@example.com";
        String name = "Test User";
        String phone = "+1234567890";

        // When
        String token = jwtConfig.generateToken(userId, email, name, phone);

        // Then
        assertNotNull(token);
        assertFalse(token.isEmpty());
        assertTrue(token.split("\\.").length == 3); // JWT has 3 parts
    }

    @Test
    void generateToken_NullPhone_ReturnsToken() {
        // Given
        String userId = "12345678-1234-1234-1234-123456789012";
        String email = "test@example.com";
        String name = "Test User";
        String phone = null;

        // When
        String token = jwtConfig.generateToken(userId, email, name, phone);

        // Then
        assertNotNull(token);
        assertFalse(token.isEmpty());
    }

    @Test
    void generateToken_EmptyPhone_ReturnsToken() {
        // Given
        String userId = "12345678-1234-1234-1234-123456789012";
        String email = "test@example.com";
        String name = "Test User";
        String phone = "";

        // When
        String token = jwtConfig.generateToken(userId, email, name, phone);

        // Then
        assertNotNull(token);
        assertFalse(token.isEmpty());
    }

    @Test
    void generateToken_ValidToken_CanBeDecoded() {
        // Given
        String userId = "12345678-1234-1234-1234-123456789012";
        String email = "test@example.com";
        String name = "Test User";
        String phone = "+1234567890";

        // When
        String token = jwtConfig.generateToken(userId, email, name, phone);

        // Then
        assertNotNull(token);
        // Basic JWT structure validation
        String[] parts = token.split("\\.");
        assertEquals(3, parts.length);

        // Can decode the payload (basic check)
        try {
            String payload = new String(java.util.Base64.getUrlDecoder().decode(parts[1]));
            assertTrue(payload.contains(userId));
            assertTrue(payload.contains(email));
            assertTrue(payload.contains(name));
        } catch (Exception e) {
            fail("Token payload should be decodable: " + e.getMessage());
        }
    }

    @Test
    void generateToken_IncludesExpiration() {
        // Given
        String userId = "12345678-1234-1234-1234-123456789012";
        String email = "test@example.com";
        String name = "Test User";
        String phone = "+1234567890";

        // When
        String token = jwtConfig.generateToken(userId, email, name, phone);

        // Then
        assertNotNull(token);
        String[] parts = token.split("\\.");
        String payload = new String(java.util.Base64.getUrlDecoder().decode(parts[1]));

        // Should contain expiration claim
        assertTrue(payload.contains("\"exp\""));
    }

    @Test
    void generateToken_IncludesIssuedAt() {
        // Given
        String userId = "12345678-1234-1234-1234-123456789012";
        String email = "test@example.com";
        String name = "Test User";
        String phone = "+1234567890";

        // When
        String token = jwtConfig.generateToken(userId, email, name, phone);

        // Then
        assertNotNull(token);
        String[] parts = token.split("\\.");
        String payload = new String(java.util.Base64.getUrlDecoder().decode(parts[1]));

        // Should contain issued at claim
        assertTrue(payload.contains("\"iat\""));
    }

    @Test
    void generateToken_IncludesSubject() {
        // Given
        String userId = "12345678-1234-1234-1234-123456789012";
        String email = "test@example.com";
        String name = "Test User";
        String phone = "+1234567890";

        // When
        String token = jwtConfig.generateToken(userId, email, name, phone);

        // Then
        assertNotNull(token);
        String[] parts = token.split("\\.");
        String payload = new String(java.util.Base64.getUrlDecoder().decode(parts[1]));

        // Should contain subject claim with user ID
        assertTrue(payload.contains("\"sub\":\"" + userId + "\""));
    }

    @Test
    void generateToken_IncludesCustomClaims() {
        // Given
        String userId = "12345678-1234-1234-1234-123456789012";
        String email = "test@example.com";
        String name = "Test User";
        String phone = "+1234567890";

        // When
        String token = jwtConfig.generateToken(userId, email, name, phone);

        // Then
        assertNotNull(token);
        String[] parts = token.split("\\.");
        String payload = new String(java.util.Base64.getUrlDecoder().decode(parts[1]));

        // Should contain custom claims
        assertTrue(payload.contains("\"email\":\"" + email + "\""));
        assertTrue(payload.contains("\"name\":\"" + name + "\""));
        assertTrue(payload.contains("\"phone\":\"" + phone + "\""));
    }

    @Test
    void generateToken_DifferentUsers_ProduceDifferentTokens() {
        // Given
        String userId1 = "12345678-1234-1234-1234-123456789012";
        String userId2 = "87654321-4321-4321-4321-210987654321";
        String email = "test@example.com";
        String name = "Test User";
        String phone = "+1234567890";

        // When
        String token1 = jwtConfig.generateToken(userId1, email, name, phone);
        String token2 = jwtConfig.generateToken(userId2, email, name, phone);

        // Then
        assertNotNull(token1);
        assertNotNull(token2);
        assertNotEquals(token1, token2);
    }

    @Test
    void generateToken_SameUser_ProducesDifferentTokens() {
        // Given - Same user but different calls should produce different tokens due to timing
        String userId = "12345678-1234-1234-1234-123456789012";
        String email = "test@example.com";
        String name = "Test User";
        String phone = "+1234567890";

        // When - Add small delay to ensure different timestamps
        String token1 = jwtConfig.generateToken(userId, email, name, phone);
        try {
            Thread.sleep(1000); // 1 second delay to ensure different timestamps
        } catch (InterruptedException e) {
            // Ignore
        }
        String token2 = jwtConfig.generateToken(userId, email, name, phone);

        // Then
        assertNotNull(token1);
        assertNotNull(token2);
        // Tokens should be different due to different timestamps
        assertNotEquals(token1, token2);
    }
}