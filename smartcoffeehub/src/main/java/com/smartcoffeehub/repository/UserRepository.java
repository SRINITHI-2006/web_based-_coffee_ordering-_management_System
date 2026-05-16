package com.smartcoffeehub.repository;

import com.smartcoffeehub.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);
    // Safe fallback: returns first match even if duplicates exist
    Optional<User> findFirstByUsername(String username);
    List<User> findAllByUsername(String username);
}