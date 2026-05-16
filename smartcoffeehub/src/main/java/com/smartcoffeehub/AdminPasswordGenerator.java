package com.smartcoffeehub;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.beans.factory.annotation.Autowired;

/**
 * FIX: This class printed an encoded admin password to the console on EVERY startup.
 * That is a security risk in production.
 *
 * Solution: annotate with @Profile("dev") so it ONLY runs when
 * the application is started with --spring.profiles.active=dev
 *
 * In production this bean will not be created at all.
 */
@Component
@Profile("dev")
public class AdminPasswordGenerator implements CommandLineRunner {

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        String rawPassword = "admin123";
        String encodedPassword = passwordEncoder.encode(rawPassword);
        System.out.println("[DEV] Encoded Admin Password: " + encodedPassword);
    }
}