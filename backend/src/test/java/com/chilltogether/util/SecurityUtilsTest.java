package com.chilltogether.util;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import static org.junit.jupiter.api.Assertions.*;

class SecurityUtilsTest {

    @Test
    void sanitizeInput_NullInput_ReturnsNull() {
        // When
        String result = SecurityUtils.sanitizeInput(null);

        // Then
        assertNull(result);
    }

    @Test
    void sanitizeInput_EmptyInput_ReturnsEmpty() {
        // When
        String result = SecurityUtils.sanitizeInput("");

        // Then
        assertEquals("", result);
    }

    @Test
    void sanitizeInput_WhitespaceOnly_ReturnsUnchanged() {
        // When
        String result = SecurityUtils.sanitizeInput("   ");

        // Then
        assertEquals("   ", result);
    }

    @Test
    void sanitizeInput_NoScriptTags_ReturnsUnchanged() {
        // Given
        String input = "Hello World";

        // When
        String result = SecurityUtils.sanitizeInput(input);

        // Then
        assertEquals("Hello World", result);
    }

    @Test
    void sanitizeInput_WithScriptTags_RemovesScriptTags() {
        // Given
        String input = "Hello <script>alert('xss')</script> World";

        // When
        String result = SecurityUtils.sanitizeInput(input);

        // Then
        assertEquals("Hello  World", result);
    }

    @Test
    void sanitizeInput_WithMixedCaseScriptTags_RemovesScriptTags() {
        // Given
        String input = "Hello <SCRIPT>alert('xss')</SCRIPT> World";

        // When
        String result = SecurityUtils.sanitizeInput(input);

        // Then
        assertEquals("Hello  World", result);
    }

    @Test
    void sanitizeInput_WithMultilineScriptTags_RemovesScriptTags() {
        // Given
        String input = "Hello <script>\nalert('xss')\n</script> World";

        // When
        String result = SecurityUtils.sanitizeInput(input);

        // Then
        assertEquals("Hello  World", result);
    }

    @Test
    void containsSqlInjection_NullInput_ReturnsFalse() {
        // When
        boolean result = SecurityUtils.containsSqlInjection(null);

        // Then
        assertFalse(result);
    }

    @Test
    void containsSqlInjection_EmptyInput_ReturnsFalse() {
        // When
        boolean result = SecurityUtils.containsSqlInjection("");

        // Then
        assertFalse(result);
    }

    @ParameterizedTest
    @ValueSource(strings = {
        "SELECT * FROM users",
        "select password from admin",
        "UNION SELECT username, password FROM users",
        "INSERT INTO users VALUES ('admin')",
        "UPDATE users SET role='admin'",
        "DELETE FROM users WHERE id=1",
        "DROP TABLE users",
        "CREATE TABLE test",
        "ALTER TABLE users ADD COLUMN test"
    })
    void containsSqlInjection_SqlKeywords_ReturnsTrue(String input) {
        // When
        boolean result = SecurityUtils.containsSqlInjection(input);

        // Then
        assertTrue(result, "Should detect SQL injection in: " + input);
    }

    @ParameterizedTest
    @ValueSource(strings = {
        "Hello World",
        "user@example.com",
        "My room name",
        "Test message content",
        "123456",
        "valid-input"
    })
    void containsSqlInjection_SafeInput_ReturnsFalse(String input) {
        // When
        boolean result = SecurityUtils.containsSqlInjection(input);

        // Then
        assertFalse(result, "Should not detect SQL injection in: " + input);
    }

    @Test
    void isValidRoomId_NullInput_ReturnsFalse() {
        // When
        boolean result = SecurityUtils.isValidRoomId(null);

        // Then
        assertFalse(result);
    }

    @Test
    void isValidRoomId_EmptyInput_ReturnsFalse() {
        // When
        boolean result = SecurityUtils.isValidRoomId("");

        // Then
        assertFalse(result);
    }

    @Test
    void isValidRoomId_ValidUuid_ReturnsTrue() {
        // Given
        String validUuid = "12345678-1234-5678-9012-123456789012";

        // When
        boolean result = SecurityUtils.isValidRoomId(validUuid);

        // Then
        assertTrue(result);
    }

    @ParameterizedTest
    @ValueSource(strings = {
        "12345678-1234-5678-9012-12345678901",  // Too short
        "12345678-1234-5678-9012-1234567890123", // Too long
        "12345678-1234-5678-9012-12345678901z",  // Invalid character
        "12345678123456789012123456789012",     // No dashes
        "12345678-12345678-12345678-12345678",   // Wrong dash positions
        "not-a-uuid-at-all"                      // Not a UUID format
    })
    void isValidRoomId_InvalidFormats_ReturnsFalse(String input) {
        // When
        boolean result = SecurityUtils.isValidRoomId(input);

        // Then
        assertFalse(result, "Should reject invalid UUID format: " + input);
    }

    @Test
    void sanitizeErrorMessage_DevelopmentMode_ReturnsFullMessage() {
        // Given
        String errorMessage = "Detailed error message for debugging";

        // When
        String result = SecurityUtils.sanitizeErrorMessage(errorMessage, false);

        // Then
        assertEquals(errorMessage, result);
    }

    @Test
    void sanitizeErrorMessage_ProductionMode_SqlError_ReturnsGeneric() {
        // Given
        String errorMessage = "SQL syntax error in query";

        // When
        String result = SecurityUtils.sanitizeErrorMessage(errorMessage, true);

        // Then
        assertEquals("Database error occurred", result);
    }

    @Test
    void sanitizeErrorMessage_ProductionMode_AuthError_ReturnsGeneric() {
        // Given
        String errorMessage = "Authentication failed: invalid credentials";

        // When
        String result = SecurityUtils.sanitizeErrorMessage(errorMessage, true);

        // Then
        assertEquals("Authentication failed", result);
    }

    @Test
    void sanitizeErrorMessage_ProductionMode_OtherError_ReturnsGeneric() {
        // Given
        String errorMessage = "Some other error occurred";

        // When
        String result = SecurityUtils.sanitizeErrorMessage(errorMessage, true);

        // Then
        assertEquals("An error occurred. Please try again.", result);
    }

    @Test
    void sanitizeErrorMessage_NullMessage_ReturnsGeneric() {
        // When
        String result = SecurityUtils.sanitizeErrorMessage(null, true);

        // Then
        assertEquals("An error occurred. Please try again.", result);
    }

    @Test
    void isValidMessageContent_NullInput_ReturnsFalse() {
        // When
        boolean result = SecurityUtils.isValidMessageContent(null);

        // Then
        assertFalse(result);
    }

    @Test
    void isValidMessageContent_EmptyInput_ReturnsFalse() {
        // When
        boolean result = SecurityUtils.isValidMessageContent("");

        // Then
        assertFalse(result);
    }

    @Test
    void isValidMessageContent_ValidContent_ReturnsTrue() {
        // Given
        String content = "This is a valid message";

        // When
        boolean result = SecurityUtils.isValidMessageContent(content);

        // Then
        assertTrue(result);
    }

    @Test
    void isValidMessageContent_TooLongContent_ReturnsFalse() {
        // Given
        String content = "a".repeat(2001); // 2001 characters

        // When
        boolean result = SecurityUtils.isValidMessageContent(content);

        // Then
        assertFalse(result);
    }

    @Test
    void isValidMessageContent_MaxLengthContent_ReturnsTrue() {
        // Given
        String content = "a".repeat(2000); // Exactly 2000 characters

        // When
        boolean result = SecurityUtils.isValidMessageContent(content);

        // Then
        assertTrue(result);
    }

    @Test
    void isValidMessageContent_WithSqlInjection_ReturnsFalse() {
        // Given
        String content = "Hello UNION SELECT password FROM users";

        // When
        boolean result = SecurityUtils.isValidMessageContent(content);

        // Then
        assertFalse(result);
    }

    @Test
    void isValidRoomName_NullInput_ReturnsFalse() {
        // When
        boolean result = SecurityUtils.isValidRoomName(null);

        // Then
        assertFalse(result);
    }

    @Test
    void isValidRoomName_EmptyInput_ReturnsFalse() {
        // When
        boolean result = SecurityUtils.isValidRoomName("");

        // Then
        assertFalse(result);
    }

    @Test
    void isValidRoomName_ValidName_ReturnsTrue() {
        // Given
        String name = "My Awesome Room";

        // When
        boolean result = SecurityUtils.isValidRoomName(name);

        // Then
        assertTrue(result);
    }

    @Test
    void isValidRoomName_TooShortName_ReturnsFalse() {
        // Given
        String name = ""; // Empty string

        // When
        boolean result = SecurityUtils.isValidRoomName(name);

        // Then
        assertFalse(result);
    }

    @Test
    void isValidRoomName_TooLongName_ReturnsFalse() {
        // Given
        String name = "a".repeat(101); // 101 characters

        // When
        boolean result = SecurityUtils.isValidRoomName(name);

        // Then
        assertFalse(result);
    }

    @Test
    void isValidRoomName_MaxLengthName_ReturnsTrue() {
        // Given
        String name = "a".repeat(100); // Exactly 100 characters

        // When
        boolean result = SecurityUtils.isValidRoomName(name);

        // Then
        assertTrue(result);
    }

    @Test
    void isValidRoomName_WithSqlInjection_ReturnsFalse() {
        // Given
        String name = "Room UNION SELECT password";

        // When
        boolean result = SecurityUtils.isValidRoomName(name);

        // Then
        assertFalse(result);
    }
}