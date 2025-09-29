package com.chilltogether.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

/**
 * Message model representing a chat message in a room
 */
public class Message {

    private static final ObjectMapper objectMapper = new ObjectMapper();

    private UUID id;
    private UUID roomId;
    private UUID senderId;
    private String content;
    private String messageType = "text"; // text, image, file, system, emoji
    private Map<String, Object> metadata = new HashMap<>(); // JSON data for additional info
    private boolean isEdited = false;
    private LocalDateTime editedAt;
    private LocalDateTime timestamp;
    
    private transient String senderName;
    private transient String senderAvatarUrl;
    
    public Message() {
        this.id = UUID.randomUUID();
        this.timestamp = LocalDateTime.now();
    }
    
    public Message(UUID roomId, UUID senderId, String content) {
        this();
        this.roomId = roomId;
        this.senderId = senderId;
        this.content = content;
    }
    
    public Message(UUID roomId, UUID senderId, String content, String messageType) {
        this();
        this.roomId = roomId;
        this.senderId = senderId;
        this.content = content;
        this.messageType = messageType != null ? messageType : "text";
    }
    
    public UUID getId() {
        return id;
    }
    
    public void setId(UUID id) {
        this.id = id;
    }
    
    public UUID getRoomId() {
        return roomId;
    }
    
    public void setRoomId(UUID roomId) {
        this.roomId = roomId;
    }
    
    public UUID getSenderId() {
        return senderId;
    }
    
    public void setSenderId(UUID senderId) {
        this.senderId = senderId;
    }
    
    public String getContent() {
        return content;
    }
    
    public void setContent(String content) {
        this.content = content;
    }
    
    public String getMessageType() {
        return messageType;
    }
    
    public void setMessageType(String messageType) {
        this.messageType = messageType;
    }
    
    public Map<String, Object> getMetadata() {
        return metadata;
    }

    public void setMetadata(Map<String, Object> metadata) {
        this.metadata = metadata != null ? metadata : new HashMap<>();
    }

    // For JSON serialization/deserialization compatibility
    @JsonProperty("metadata")
    public String getMetadataAsString() throws Exception {
        if (metadata == null || metadata.isEmpty()) {
            return "{}";
        }
        return objectMapper.writeValueAsString(metadata);
    }

    @JsonProperty("metadata")
    public void setMetadataFromString(String metadataJson) throws Exception {
        if (metadataJson == null || metadataJson.trim().isEmpty()) {
            this.metadata = new HashMap<>();
        } else {
            this.metadata = objectMapper.readValue(metadataJson, new TypeReference<Map<String, Object>>() {});
        }
    }
    
    @JsonProperty("isEdited")
    public boolean isEdited() {
        return isEdited;
    }
    
    public void setEdited(boolean edited) {
        isEdited = edited;
        if (edited) {
            this.editedAt = LocalDateTime.now();
        }
    }
    
    public LocalDateTime getEditedAt() {
        return editedAt;
    }
    
    public void setEditedAt(LocalDateTime editedAt) {
        this.editedAt = editedAt;
    }
    
    public LocalDateTime getTimestamp() {
        return timestamp;
    }
    
    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }
    
    public String getSenderName() {
        return senderName;
    }
    
    public void setSenderName(String senderName) {
        this.senderName = senderName;
    }
    
    public String getSenderAvatarUrl() {
        return senderAvatarUrl;
    }
    
    public void setSenderAvatarUrl(String senderAvatarUrl) {
        this.senderAvatarUrl = senderAvatarUrl;
    }
    
    public boolean isSystemMessage() {
        return "system".equals(messageType);
    }
    
    public boolean isFileMessage() {
        return "file".equals(messageType) || "image".equals(messageType);
    }
    
    public void markAsEdited() {
        this.isEdited = true;
        this.editedAt = LocalDateTime.now();
    }
    
    @Override
    public String toString() {
        return String.format("Message{id=%s, roomId=%s, senderId=%s, type='%s', content='%s', timestamp=%s}", 
                            id, roomId, senderId, messageType, 
                            content.length() > 50 ? content.substring(0, 50) + "..." : content, 
                            timestamp);
    }
}
