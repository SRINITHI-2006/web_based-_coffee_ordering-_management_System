package com.smartcoffeehub.service;

import com.smartcoffeehub.entity.AccessToken;
import com.smartcoffeehub.entity.User;
import com.smartcoffeehub.repository.UserRepository;
import com.smartcoffeehub.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private EmailService emailService;

    @Autowired
    private AccessTokenService accessTokenService;

    public User registerUser(User user, String accessToken) {
        String rawRole = user.getRole().name().toUpperCase();
        if (!List.of("ADMIN", "CHEF", "WAITER", "CUSTOMER").contains(rawRole)) {
            throw new IllegalArgumentException("Invalid role: " + rawRole);
        }
        user.setRole(User.Role.valueOf(rawRole));

        if (user.getRole() == User.Role.ADMIN) {
            throw new RuntimeException("Admin cannot be registered!");
        }

        if (user.getRole() == User.Role.CHEF || user.getRole() == User.Role.WAITER) {
            if (accessToken == null || accessToken.isEmpty()) {
                throw new RuntimeException("Access token required for " + user.getRole() + " registration!");
            }
            AccessToken token = accessTokenService.validateToken(accessToken, user.getRole().name());
            accessTokenService.markUsed(token);
        }

        // FIX: Check for duplicate username
        if (userRepository.findByUsername(user.getUsername()).isPresent()) {
            throw new RuntimeException("Username '" + user.getUsername() + "' is already taken.");
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setFirstLogin(true);

        User savedUser = userRepository.save(user);

        if (savedUser.getRole() == User.Role.CUSTOMER) {
            emailService.sendWelcomeEmail(savedUser.getEmail(), savedUser.getUsername());
        }

        return savedUser;
    }

    /**
     * FIX: Now throws RuntimeException on failure instead of returning a plain string.
     * This lets UserController return HTTP 401 properly.
     * The old version returned "Invalid username or password!" as HTTP 200.
     */
    public String loginUser(String username, String password) {
        Optional<User> userOpt = userRepository.findByUsername(username);
        if (userOpt.isEmpty()) {
            throw new RuntimeException("Invalid username or password!");
        }

        User user = userOpt.get();
        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new RuntimeException("Invalid username or password!");
        }

        return jwtUtil.generateToken(user.getUsername(), user.getRole().name());
    }

    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + id));
    }

    public User getUserByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException(
                        "User not found with username: " + username));
    }
}