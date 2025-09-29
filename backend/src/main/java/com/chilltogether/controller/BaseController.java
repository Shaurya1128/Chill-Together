package com.chilltogether.controller;

import org.springframework.http.ResponseEntity;
import java.util.Map;

public abstract class BaseController {

    protected ResponseEntity<?> badRequest(String error) {
        return ResponseEntity.badRequest().body(Map.of("error", error));
    }

    protected ResponseEntity<?> internalServerError(String error) {
        return ResponseEntity.internalServerError().body(Map.of("error", error));
    }

    protected ResponseEntity<?> unauthorized(String error) {
        return ResponseEntity.status(401).body(Map.of("error", error));
    }

    protected ResponseEntity<?> notFound(String error) {
        return ResponseEntity.status(404).body(Map.of("error", error));
    }

    protected ResponseEntity<?> ok(Object data) {
        return ResponseEntity.ok(data);
    }
}