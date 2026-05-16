package com.smartcoffeehub.controller;

import com.smartcoffeehub.dto.BookingRequest;
import com.smartcoffeehub.entity.Customer;
import com.smartcoffeehub.entity.TableBooking;
import com.smartcoffeehub.entity.User;
import com.smartcoffeehub.repository.CustomerRepository;
import com.smartcoffeehub.service.BookingService;
import com.smartcoffeehub.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.List;

// FIX 1: Added package declaration + all missing imports

@RestController
@RequestMapping("/bookings")
public class BookingController {

    @Autowired
    private UserService userService;

    @Autowired
    private BookingService bookingService;

    @Autowired
    private CustomerRepository customerRepository;

    /**
     * Parses datetime-local strings with OR without seconds
     * ("2024-01-15T14:30" and "2024-01-15T14:30:00").
     */
    private LocalDateTime parseDateTime(String raw) {
        try {
            return LocalDateTime.parse(raw); // ISO with seconds
        } catch (DateTimeParseException e) {
            return LocalDateTime.parse(raw, DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm"));
        }
    }

    private Customer resolveCustomer() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.getUserByUsername(auth.getName());
        return customerRepository.findByUser(user)
                .orElseThrow(() -> new RuntimeException(
                        "Customer profile not found. Please complete your profile first."));
    }

    // Book a table
    @PostMapping("/book")
    public ResponseEntity<?> bookTable(@RequestBody BookingRequest request) {
        try {
            // FIX 2: Validate required fields before calling service
            if (request.getTableNumber() == null) {
                return ResponseEntity.badRequest().body("tableNumber is required.");
            }
            if (request.getBookingDatetime() == null || request.getBookingDatetime().isBlank()) {
                return ResponseEntity.badRequest().body("bookingDatetime is required.");
            }
            Customer customer = resolveCustomer();
            TableBooking booking = bookingService.bookTable(
                    customer,
                    request.getTableNumber(),
                    parseDateTime(request.getBookingDatetime()),
                    request.getDurationHours(),
                    request.getPartySize()
            );
            return ResponseEntity.ok(booking);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Update a booking
    @PutMapping("/{bookingId}")
    public ResponseEntity<?> updateBooking(@PathVariable Long bookingId,
                                           @RequestBody BookingRequest request) {
        try {
            if (request.getBookingDatetime() == null || request.getBookingDatetime().isBlank()) {
                return ResponseEntity.badRequest().body("bookingDatetime is required.");
            }
            Customer customer = resolveCustomer();
            TableBooking updated = bookingService.updateBooking(
                    bookingId,
                    customer,
                    parseDateTime(request.getBookingDatetime()),
                    request.getDurationHours(),
                    request.getPartySize()
            );
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Cancel booking
    @DeleteMapping("/{bookingId}")
    public ResponseEntity<?> cancelBooking(@PathVariable Long bookingId) {
        try {
            Customer customer = resolveCustomer();
            TableBooking cancelled = bookingService.cancelBooking(bookingId, customer);
            return ResponseEntity.ok(cancelled);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Get all bookings of the logged-in customer
    @GetMapping
    public ResponseEntity<?> getCustomerBookings() {
        try {
            Customer customer = resolveCustomer();
            List<TableBooking> bookings = bookingService.getCustomerBookings(customer.getId());
            return ResponseEntity.ok(bookings);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}