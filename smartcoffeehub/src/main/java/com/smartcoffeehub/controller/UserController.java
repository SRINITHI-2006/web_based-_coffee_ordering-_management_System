package com.smartcoffeehub.controller;

import com.smartcoffeehub.entity.User;
import com.smartcoffeehub.security.JwtUtil;
import com.smartcoffeehub.service.AccessTokenService;
import com.smartcoffeehub.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserService userService;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private AccessTokenService accessTokenService;

    // Register endpoint (Customer free, Chef/Waiter need access token)
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user,
                                      @RequestParam(required = false) String accessToken) {
        try {
            User saved = userService.registerUser(user, accessToken);
            return ResponseEntity.ok(saved);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Admin-only: Generate Access Token for staff registration
    @PostMapping("/generateAccessToken")
    public ResponseEntity<?> generateAccessToken(
            @RequestHeader("Authorization") String authHeader,
            @RequestParam String role) {
        String token = authHeader.replace("Bearer ", "");
        if (!jwtUtil.validateToken(token)) {
            return ResponseEntity.status(401).body("Invalid token!");
        }
        String userRole = jwtUtil.extractRole(token);
        if (!"ADMIN".equalsIgnoreCase(userRole)) {
            return ResponseEntity.status(403).body("Only ADMIN can generate access tokens!");
        }
        return ResponseEntity.ok(accessTokenService.generateToken(role));
    }

    /**
     * FIX: Login now returns HTTP 401 on failure instead of HTTP 200 with an error string.
     * The original returned a plain String which always came back as 200 OK,
     * making it impossible for the frontend to distinguish success from failure.
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestParam String username, @RequestParam String password) {
        try {
            String token = userService.loginUser(username, password);
            return ResponseEntity.ok(Map.of("token", token));
        } catch (RuntimeException e) {
            return ResponseEntity.status(401).body(e.getMessage());
        }
    }
}