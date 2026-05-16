package com.smartcoffeehub.service;

import com.smartcoffeehub.entity.AccessToken;
import com.smartcoffeehub.repository.AccessTokenRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class AccessTokenService {

    @Autowired
    private AccessTokenRepository repo;

    public String generateToken(String role) {
        if (!("CHEF".equalsIgnoreCase(role) || "WAITER".equalsIgnoreCase(role))) {
            throw new RuntimeException("Only CHEF or WAITER roles can get access tokens");
        }

        String token = UUID.randomUUID().toString();

        AccessToken accessToken = new AccessToken();
        accessToken.setToken(token);
        accessToken.setRole(role.toUpperCase());

        repo.save(accessToken);

        return token;
    }

    public AccessToken validateToken(String token, String role) {
        return repo.findByToken(token)
                .filter(t -> !t.isUsed() && t.getRole().equalsIgnoreCase(role))
                .orElseThrow(() -> new RuntimeException("Invalid or expired access token!"));
    }

    public void markUsed(AccessToken token) {
        token.setUsed(true);
        repo.save(token);
    }
}