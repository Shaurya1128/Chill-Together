package com.chilltogether.controller;

import com.chilltogether.model.User;
import com.chilltogether.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;

public abstract class BaseWebSocketController {

    @Autowired
    protected AuthService authService;

    protected String getUserIdFromSession(SimpMessageHeaderAccessor headerAccessor, java.security.Principal principal) {
        try {
            java.util.Map<String, Object> sessionAttributes = headerAccessor.getSessionAttributes();
            if (sessionAttributes != null) {
                Object userId = sessionAttributes.get("userId");
                if (userId != null) {
                    return userId.toString();
                }
            }

            if (principal != null) {
                return principal.getName();
            }

            String jwt = getJwtFromSession(headerAccessor);
            if (jwt != null) {
                User user = authService.getUserFromJwt("Bearer " + jwt);
                if (user != null) {
                    return user.getId().toString();
                }
            }

            return null;
        } catch (Exception e) {
            return null;
        }
    }

    protected String getJwtFromSession(SimpMessageHeaderAccessor headerAccessor) {
        try {
            java.util.Map<String, Object> sessionAttributes = headerAccessor.getSessionAttributes();
            if (sessionAttributes != null) {
                Object jwt = sessionAttributes.get("jwt");
                if (jwt != null) {
                    return jwt.toString();
                }
            }

            Object authHeader = headerAccessor.getFirstNativeHeader("Authorization");
            if (authHeader != null) {
                String token = authHeader.toString();
                if (token.startsWith("Bearer ")) {
                    return token.substring(7);
                }
                return token;
            }

            return null;
        } catch (Exception e) {
            return null;
        }
    }
}