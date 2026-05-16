package com.smartcoffeehub.controller;

import com.smartcoffeehub.entity.Customer;
import com.smartcoffeehub.entity.User;
import com.smartcoffeehub.repository.CustomerRepository;
import com.smartcoffeehub.service.CustomerService;
import com.smartcoffeehub.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/customers")
public class CustomerController {

    @Autowired
    private CustomerService customerService;

    @Autowired
    private UserService userService;

    @Autowired
    private CustomerRepository customerRepository;

    /**
     * Save customer details after registration.
     * FIX: Check if customer profile already exists to prevent duplicates.
     */
    @PostMapping("/save")
    public ResponseEntity<?> saveCustomer(@RequestBody Customer customerRequest) {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String loggedInUsername = authentication.getName();
            User user = userService.getUserByUsername(loggedInUsername);

            if (user == null || !user.getRole().equals(User.Role.CUSTOMER)) {
                return ResponseEntity.badRequest().body("Only CUSTOMER role can have customer details!");
            }

            // FIX: Prevent duplicate customer profiles for the same user
            if (customerRepository.findByUser(user).isPresent()) {
                return ResponseEntity.badRequest().body(
                        "Customer profile already exists. Use the update endpoint to modify it.");
            }

            Customer saved = customerService.saveCustomer(customerRequest, user);
            return ResponseEntity.ok(saved);

        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Get customer details of logged-in customer
    @GetMapping("/me")
    public ResponseEntity<?> getCustomerDetails() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String loggedInUsername = authentication.getName();
        User user = userService.getUserByUsername(loggedInUsername);

        if (!user.getRole().equals(User.Role.CUSTOMER)) {
            return ResponseEntity.badRequest().body("Only CUSTOMER can view this data!");
        }

        Customer customer = customerService.getCustomerByUserId(user.getId());
        if (customer == null) {
            return ResponseEntity.badRequest().body("Customer not found!");
        }
        return ResponseEntity.ok(customer);
    }

    /**
     * Update customer details.
     * FIX: New endpoint so customers can update their profile without duplicating.
     */
    @PutMapping("/update")
    public ResponseEntity<?> updateCustomer(@RequestBody Customer customerRequest) {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String loggedInUsername = authentication.getName();
            User user = userService.getUserByUsername(loggedInUsername);

            if (!user.getRole().equals(User.Role.CUSTOMER)) {
                return ResponseEntity.badRequest().body("Only CUSTOMER role can update customer details!");
            }

            Customer existing = customerRepository.findByUser(user)
                    .orElseThrow(() -> new RuntimeException(
                            "Customer profile not found. Please create one first via POST /customers/save."));

            existing.setFirstName(customerRequest.getFirstName());
            existing.setLastName(customerRequest.getLastName());
            existing.setContactNumber(customerRequest.getContactNumber());
            existing.setAddress(customerRequest.getAddress());
            // Email stays in sync with the User account — do not allow changing it here

            Customer updated = customerService.saveCustomer(existing, user);
            return ResponseEntity.ok(updated);

        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}