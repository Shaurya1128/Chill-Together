package com.chilltogether.model;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.time.Instant;
import java.util.UUID;

public class AdminLog {

    private UUID id;
    private UUID adminId;
    private String action;
    private String targetType; // "user", "room", etc.
    private UUID targetId;
    private String details;
    private String ipAddress;
    private String userAgent;

    @JsonProperty("created_at")
    private Instant createdAt;

    public AdminLog() {
        this.id = UUID.randomUUID();
        this.createdAt = Instant.now();
    }

    public AdminLog(UUID adminId, String action, String targetType, UUID targetId, String details) {
        this();
        this.adminId = adminId;
        this.action = action;
        this.targetType = targetType;
        this.targetId = targetId;
        this.details = details;
    }

    // Getters and setters
    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public UUID getAdminId() {
        return adminId;
    }

    public void setAdminId(UUID adminId) {
        this.adminId = adminId;
    }

    public String getAction() {
        return action;
    }

    public void setAction(String action) {
        this.action = action;
    }

    public String getTargetType() {
        return targetType;
    }

    public void setTargetType(String targetType) {
        this.targetType = targetType;
    }

    public UUID getTargetId() {
        return targetId;
    }

    public void setTargetId(UUID targetId) {
        this.targetId = targetId;
    }

    public String getDetails() {
        return details;
    }

    public void setDetails(String details) {
        this.details = details;
    }

    public String getIpAddress() {
        return ipAddress;
    }

    public void setIpAddress(String ipAddress) {
        this.ipAddress = ipAddress;
    }

    public String getUserAgent() {
        return userAgent;
    }

    public void setUserAgent(String userAgent) {
        this.userAgent = userAgent;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    @Override
    public String toString() {
        return String.format("AdminLog{id=%s, adminId=%s, action='%s', targetType='%s', targetId=%s, createdAt=%s}",
                             id, adminId, action, targetType, targetId, createdAt);
    }
}