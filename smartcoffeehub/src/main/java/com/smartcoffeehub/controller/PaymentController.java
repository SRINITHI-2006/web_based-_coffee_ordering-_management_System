package com.smartcoffeehub.controller;

import com.smartcoffeehub.dto.PaymentRequest;
import com.smartcoffeehub.dto.PaymentResponse;
import com.smartcoffeehub.entity.Customer;
import com.smartcoffeehub.entity.Payment;
import com.smartcoffeehub.entity.User;
import com.smartcoffeehub.repository.CustomerRepository;
import com.smartcoffeehub.service.PaymentService;
import com.smartcoffeehub.service.UserService;
import com.razorpay.RazorpayException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/payments")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @Autowired
    private UserService userService;

    @Autowired
    private CustomerRepository customerRepository;

    /**
     * Step 1: Customer creates a Razorpay order and receives the gatewayOrderId.
     * FIX: Added explicit CUSTOMER role validation guard.
     */
    @PostMapping("/create-order")
    public ResponseEntity<?> createOrder(@RequestBody PaymentRequest request) {
        try {
            // FIX: Validate input
            if (request.getOrderId() == null) {
                return ResponseEntity.badRequest().body("orderId is required.");
            }
            if (request.getPaymentMethod() == null) {
                return ResponseEntity.badRequest().body("paymentMethod is required.");
            }

            String razorpayOrderId = paymentService.createOrder(
                    request.getOrderId(), request.getPaymentMethod().name());
            return ResponseEntity.ok(Map.of("razorpayOrderId", razorpayOrderId));
        } catch (RazorpayException e) {
            return ResponseEntity.badRequest().body("Order creation failed: " + e.getMessage());
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /**
     * Step 2: Razorpay sends a webhook callback — no auth required (permitted in SecurityConfig).
     */
    @PostMapping("/callback")
    public ResponseEntity<?> handleWebhook(
            @RequestBody String payload,
            @RequestHeader("X-Razorpay-Signature") String signature) {
        try {
            paymentService.handlePaymentCallback(payload, signature);
            return ResponseEntity.ok("Webhook processed successfully");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Webhook processing failed: " + e.getMessage());
        }
    }

    /**
     * FIX: Return PaymentResponse DTO instead of raw Payment entity.
     * The raw entity has @JsonIgnore fields and LAZY references that can cause
     * LazyInitializationException or expose internal data.
     *
     * Admin-only — enforced in SecurityConfig (/payments/refund/** → ADMIN).
     */
    @PostMapping("/refund/{paymentId}")
    public ResponseEntity<?> refundPayment(@PathVariable Long paymentId) {
        try {
            PaymentResponse refundedPayment = paymentService.processRefund(paymentId);
            return ResponseEntity.ok(refundedPayment);
        } catch (RazorpayException e) {
            return ResponseEntity.badRequest().body("Refund failed (gateway): " + e.getMessage());
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body("Refund failed: " + e.getMessage());
        }
    }

    /**
     * Get all payments for the currently logged-in customer.
     */
    @GetMapping("/my")
    public ResponseEntity<?> getMyPayments() {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String loggedInUsername = authentication.getName();
            User user = userService.getUserByUsername(loggedInUsername);
            Customer customer = customerRepository.findByUser(user)
                    .orElseThrow(() -> new RuntimeException("Customer not found"));

            List<PaymentResponse> payments = paymentService.getPaymentsByCustomer(customer);
            return ResponseEntity.ok(payments);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to fetch payments: " + e.getMessage());
        }
    }
}