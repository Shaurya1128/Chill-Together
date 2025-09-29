package com.chilltogether.controller;

import com.chilltogether.dto.AdminStats;
import com.chilltogether.model.User;
import com.chilltogether.model.Room;
import com.chilltogether.service.AdminService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/admin")
public class AdminController extends BaseController {

    @Autowired
    private AdminService adminService;

    @GetMapping("/stats")
    public ResponseEntity<AdminStats> getAdminStats(
            @RequestHeader(value = "Authorization", required = false) String jwt) {
        try {
            System.out.println("AdminController.getAdminStats called");
            // Check admin access
            if (jwt != null && jwt.startsWith("Bearer ")) {
                jwt = jwt.substring(7);
            }
            adminService.checkAdminAccess(jwt);

            AdminStats stats = adminService.getAdminStats();
            System.out.println("AdminController.getAdminStats returning: " + stats);
            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            System.err.println("AdminController.getAdminStats error: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body(null);
        }
    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers(
            @RequestHeader(value = "Authorization", required = false) String jwt) {
        try {
            // Check admin access
            if (jwt != null && jwt.startsWith("Bearer ")) {
                jwt = jwt.substring(7);
            }
            adminService.checkAdminAccess(jwt);

            List<User> users = adminService.getAllUsers();
            return ResponseEntity.ok(users);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(null);
        }
    }

    @GetMapping("/rooms")
    public ResponseEntity<List<Room>> getAllRooms(
            @RequestHeader(value = "Authorization", required = false) String jwt) {
        try {
            // Check admin access
            if (jwt != null && jwt.startsWith("Bearer ")) {
                jwt = jwt.substring(7);
            }
            adminService.checkAdminAccess(jwt);

            List<Room> rooms = adminService.getAllRooms();
            return ResponseEntity.ok(rooms);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(null);
        }
    }

    @PostMapping("/users/{userId}/ban")
    public ResponseEntity<?> banUser(
            @PathVariable UUID userId,
            @RequestHeader(value = "Authorization", required = false) String jwt) {
        try {
            // Check admin access
            if (jwt != null && jwt.startsWith("Bearer ")) {
                jwt = jwt.substring(7);
            }
            adminService.checkAdminAccess(jwt);

            adminService.banUser(userId);
            return ResponseEntity.ok(Map.of("message", "User banned successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/users/{userId}/unban")
    public ResponseEntity<?> unbanUser(
            @PathVariable UUID userId,
            @RequestHeader(value = "Authorization", required = false) String jwt) {
        try {
            // Check admin access
            if (jwt != null && jwt.startsWith("Bearer ")) {
                jwt = jwt.substring(7);
            }
            adminService.checkAdminAccess(jwt);

            adminService.unbanUser(userId);
            return ResponseEntity.ok(Map.of("message", "User unbanned successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/users/{userId}")
    public ResponseEntity<?> deleteUser(
            @PathVariable UUID userId,
            @RequestHeader(value = "Authorization", required = false) String jwt) {
        try {
            // Check admin access
            if (jwt != null && jwt.startsWith("Bearer ")) {
                jwt = jwt.substring(7);
            }
            adminService.checkAdminAccess(jwt);

            adminService.deleteUser(userId);
            return ResponseEntity.ok(Map.of("message", "User deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/rooms/{roomId}/close")
    public ResponseEntity<?> closeRoom(
            @PathVariable UUID roomId,
            @RequestHeader(value = "Authorization", required = false) String jwt) {
        try {
            // Check admin access
            if (jwt != null && jwt.startsWith("Bearer ")) {
                jwt = jwt.substring(7);
            }
            adminService.checkAdminAccess(jwt);

            adminService.closeRoom(roomId);
            return ResponseEntity.ok(Map.of("message", "Room closed successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/rooms/{roomId}")
    public ResponseEntity<?> deleteRoom(
            @PathVariable UUID roomId,
            @RequestHeader(value = "Authorization", required = false) String jwt) {
        try {
            // Check admin access
            if (jwt != null && jwt.startsWith("Bearer ")) {
                jwt = jwt.substring(7);
            }
            adminService.checkAdminAccess(jwt);

            adminService.deleteRoom(roomId);
            return ResponseEntity.ok(Map.of("message", "Room deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}