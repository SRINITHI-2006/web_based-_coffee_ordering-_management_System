package com.smartcoffeehub.controller;

import com.smartcoffeehub.dto.FoodOrderResponse;
import com.smartcoffeehub.entity.FoodOrder;
import com.smartcoffeehub.entity.Staff;
import com.smartcoffeehub.entity.User;
import com.smartcoffeehub.service.FoodOrderService;
import com.smartcoffeehub.service.StaffService;
import com.smartcoffeehub.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException; // FIX: was java.nio.file.AccessDeniedException (WRONG!)
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/staff")
public class StaffController {

    @Autowired
    private StaffService staffService;
    @Autowired
    private FoodOrderService foodOrderService;
    @Autowired
    private UserService userService;

    /**
     * FIX: /staff/save should only be called by the logged-in CHEF or WAITER to save
     * their OWN profile. The SecurityConfig was allowing any CHEF or WAITER, and
     * StaffService does a weak role check.
     *
     * We now force the staff object's user to always be the currently logged-in user,
     * preventing one CHEF from registering another CHEF.
     */
    @PostMapping("/save")
    public ResponseEntity<?> saveStaff(@RequestBody Staff staff) {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String loggedInUsername = authentication.getName();
            User user = userService.getUserByUsername(loggedInUsername);

            // FIX: Force the staff profile to be linked to the currently logged-in user
            staff.setUser(user);

            Staff savedStaff = staffService.saveStaff(staff);
            return ResponseEntity.ok(savedStaff);
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(403).body("Access denied: " + e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to save staff: " + e.getMessage());
        }
    }

    @GetMapping("/chef/orders")
    public ResponseEntity<List<FoodOrderResponse>> getChefOrders() {
        List<FoodOrder> pendingOrders = foodOrderService.getOrdersByStatus(FoodOrder.OrderStatus.PENDING);
        List<FoodOrder> inPreparationOrders = foodOrderService.getOrdersByStatus(FoodOrder.OrderStatus.IN_PREPARATION);
        pendingOrders.addAll(inPreparationOrders);
        List<FoodOrderResponse> responses = foodOrderService.convertOrdersToResponse(pendingOrders);
        return ResponseEntity.ok(responses);
    }

    @PutMapping("/chef/orders/status/{orderId}")
    public ResponseEntity<?> updateOrderStatusForChef(@PathVariable Long orderId,
                                                       @RequestParam FoodOrder.OrderStatus newStatus) {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String loggedInUsername = authentication.getName();
            User user = userService.getUserByUsername(loggedInUsername);
            Staff staff = staffService.getStaffByUserId(user.getId())
                    .orElseThrow(() -> new RuntimeException("Staff profile not found."));

            if (staff.getStaffType() != Staff.StaffType.CHEF) {
                // FIX: return 403 with clear message instead of 400
                return ResponseEntity.status(403).body("Only a Chef can perform this action.");
            }

            FoodOrder updatedOrder = foodOrderService.updateOrderStatus(orderId, newStatus, staff.getId());
            FoodOrderResponse response = foodOrderService.convertOrderToResponse(updatedOrder);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to update order status: " + e.getMessage());
        }
    }

    @PutMapping("/chef/orders/ready-time/{orderId}")
    public ResponseEntity<?> setEstimatedReadyTime(@PathVariable Long orderId,
                                                    @RequestParam LocalDateTime estimatedReadyTime) {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String loggedInUsername = authentication.getName();
            User user = userService.getUserByUsername(loggedInUsername);
            Staff staff = staffService.getStaffByUserId(user.getId())
                    .orElseThrow(() -> new RuntimeException("Staff profile not found."));

            if (staff.getStaffType() != Staff.StaffType.CHEF) {
                return ResponseEntity.status(403).body("Only a Chef can perform this action.");
            }

            FoodOrder updatedOrder = foodOrderService.updateEstimatedReadyTime(
                    orderId, estimatedReadyTime, staff.getId());
            FoodOrderResponse response = foodOrderService.convertOrderToResponse(updatedOrder);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to set estimated ready time: " + e.getMessage());
        }
    }

    @GetMapping("/waiter/orders")
    public ResponseEntity<List<FoodOrderResponse>> getWaiterOrders() {
        List<FoodOrder> readyOrders = foodOrderService.getOrdersByStatus(FoodOrder.OrderStatus.READY);
        List<FoodOrderResponse> responses = foodOrderService.convertOrdersToResponse(readyOrders);
        return ResponseEntity.ok(responses);
    }

    @PutMapping("/waiter/orders/status/{orderId}")
    public ResponseEntity<?> updateOrderStatusForWaiter(@PathVariable Long orderId,
                                                         @RequestParam FoodOrder.OrderStatus newStatus) {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String loggedInUsername = authentication.getName();
            User user = userService.getUserByUsername(loggedInUsername);
            Staff staff = staffService.getStaffByUserId(user.getId())
                    .orElseThrow(() -> new RuntimeException("Staff profile not found."));

            if (staff.getStaffType() != Staff.StaffType.WAITER) {
                return ResponseEntity.status(403).body("Only a Waiter can perform this action.");
            }

            FoodOrder updatedOrder = foodOrderService.updateOrderStatus(orderId, newStatus, staff.getId());
            FoodOrderResponse response = foodOrderService.convertOrderToResponse(updatedOrder);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to update order status: " + e.getMessage());
        }
    }
}