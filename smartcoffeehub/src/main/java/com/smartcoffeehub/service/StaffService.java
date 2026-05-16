package com.smartcoffeehub.service;

import com.smartcoffeehub.entity.Staff;
import com.smartcoffeehub.entity.User;
import com.smartcoffeehub.repository.StaffRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.AccessDeniedException; // FIX: was java.nio.file.AccessDeniedException (WRONG)
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class StaffService {

    @Autowired
    private StaffRepository staffRepository;

    @Autowired
    private UserService userService;

    private static final Logger logger = LoggerFactory.getLogger(StaffService.class);

    /**
     * FIX: The original used java.nio.file.AccessDeniedException instead of
     * org.springframework.security.access.AccessDeniedException.
     * The wrong import meant Spring Security couldn't map it to a 403 response —
     * it would have produced a 500 Internal Server Error instead.
     *
     * Also: the role check now uses the logged-in user's role from the User entity,
     * consistent with the StaffController forcing staff.user = logged-in user.
     */
    public Staff saveStaff(Staff staff) throws AccessDeniedException {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String loggedInUsername = authentication.getName();

        User user = userService.getUserByUsername(loggedInUsername);
        if (user == null) {
            throw new IllegalArgumentException("User not found for username: " + loggedInUsername);
        }

        String roleName = user.getRole().name();

        // ADMIN can save any staff — CHEF/WAITER can only save their own role
        if (!"ADMIN".equals(roleName) && !roleName.equalsIgnoreCase(staff.getStaffType().name())) {
            throw new AccessDeniedException("Role mismatch: You can only register a staff profile that matches your own role.");
        }

        // FIX: Check if staff profile already exists for this user
        if (staffRepository.findByUser_Id(user.getId()).isPresent()) {
            throw new RuntimeException("Staff profile already exists for this user.");
        }

        return staffRepository.save(staff);
    }

    public Optional<Staff> getStaffByUserId(Long userId) {
        return staffRepository.findByUser_Id(userId);
    }
}