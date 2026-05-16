package com.smartcoffeehub.controller;

import com.smartcoffeehub.dto.FoodOrderResponse;
import com.smartcoffeehub.entity.Customer;
import com.smartcoffeehub.entity.FoodOrder;
import com.smartcoffeehub.entity.OrderItem;
import com.smartcoffeehub.entity.User;
import com.smartcoffeehub.repository.CustomerRepository;
import com.smartcoffeehub.service.FoodOrderService;
import com.smartcoffeehub.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/orders")
public class FoodOrderController {

    @Autowired
    private FoodOrderService foodOrderService;
    @Autowired
    private UserService userService;
    @Autowired
    private CustomerRepository customerRepository;

    @PostMapping("/dine-in")
    public ResponseEntity<?> placeDineInOrder(@RequestBody FoodOrder orderRequest) {
        try {
            // FIX: Validate tableBooking before calling .getId() to prevent NullPointerException
            if (orderRequest.getTableBooking() == null || orderRequest.getTableBooking().getId() == null) {
                return ResponseEntity.badRequest().body("tableBooking with a valid id is required.");
            }
            if (orderRequest.getItems() == null || orderRequest.getItems().isEmpty()) {
                return ResponseEntity.badRequest().body("Order must contain at least one item.");
            }

            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String loggedInUsername = authentication.getName();
            User user = userService.getUserByUsername(loggedInUsername);
            Customer customer = customerRepository.findByUser(user)
                    .orElseThrow(() -> new RuntimeException("Customer not found"));

            FoodOrder newOrder = foodOrderService.createDineInOrder(
                    customer,
                    orderRequest.getTableBooking().getId(),
                    orderRequest.getItems(),
                    orderRequest.getSpecialInstructions()
            );
            FoodOrderResponse response = foodOrderService.convertOrderToResponse(newOrder);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to place order: " + e.getMessage());
        }
    }

    @DeleteMapping("/cancel/{orderId}")
    public ResponseEntity<?> cancelOrder(@PathVariable Long orderId) {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String loggedInUsername = authentication.getName();
            User user = userService.getUserByUsername(loggedInUsername);
            Customer customer = customerRepository.findByUser(user)
                    .orElseThrow(() -> new RuntimeException("Customer not found"));

            FoodOrder cancelledOrder = foodOrderService.cancelOrder(orderId, customer);
            FoodOrderResponse response = foodOrderService.convertOrderToResponse(cancelledOrder);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to cancel order: " + e.getMessage());
        }
    }

    @GetMapping("/customer")
    public ResponseEntity<?> getCustomerOrders() {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String loggedInUsername = authentication.getName();
            User user = userService.getUserByUsername(loggedInUsername);
            Customer customer = customerRepository.findByUser(user)
                    .orElseThrow(() -> new RuntimeException("Customer not found"));

            List<FoodOrder> orders = foodOrderService.getOrdersByCustomer(customer);
            List<FoodOrderResponse> responses = foodOrderService.convertOrdersToResponse(orders);
            return ResponseEntity.ok(responses);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to get customer orders: " + e.getMessage());
        }
    }

    @PutMapping("/{orderId}/items")
    public ResponseEntity<?> updateOrderItems(@PathVariable Long orderId,
                                              @RequestBody List<OrderItem> updatedItems) {
        try {
            // FIX: Validate items list
            if (updatedItems == null || updatedItems.isEmpty()) {
                return ResponseEntity.badRequest().body("Updated items list cannot be empty.");
            }

            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String loggedInUsername = authentication.getName();
            User user = userService.getUserByUsername(loggedInUsername);
            Customer customer = customerRepository.findByUser(user)
                    .orElseThrow(() -> new RuntimeException("Customer not found"));

            FoodOrder updatedOrder = foodOrderService.updateOrderItems(orderId, customer, updatedItems);
            FoodOrderResponse response = foodOrderService.convertOrderToResponse(updatedOrder);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to update order: " + e.getMessage());
        }
    }
}