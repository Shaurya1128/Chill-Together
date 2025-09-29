package com.chilltogether.dto;

public class AdminStats {
    private long totalUsers;
    private long activeRooms;
    private long totalRooms;
    private double revenue;

    public AdminStats() {}

    public AdminStats(long totalUsers, long activeRooms, long totalRooms, double revenue) {
        this.totalUsers = totalUsers;
        this.activeRooms = activeRooms;
        this.totalRooms = totalRooms;
        this.revenue = revenue;
    }

    // Getters and setters
    public long getTotalUsers() {
        return totalUsers;
    }

    public void setTotalUsers(long totalUsers) {
        this.totalUsers = totalUsers;
    }

    public long getActiveRooms() {
        return activeRooms;
    }

    public void setActiveRooms(long activeRooms) {
        this.activeRooms = activeRooms;
    }

    public long getTotalRooms() {
        return totalRooms;
    }

    public void setTotalRooms(long totalRooms) {
        this.totalRooms = totalRooms;
    }

    public double getRevenue() {
        return revenue;
    }

    public void setRevenue(double revenue) {
        this.revenue = revenue;
    }
}