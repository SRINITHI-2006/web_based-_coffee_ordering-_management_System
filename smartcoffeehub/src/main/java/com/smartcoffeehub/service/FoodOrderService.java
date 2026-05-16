package com.smartcoffeehub.service;

import com.smartcoffeehub.dto.FoodOrderResponse;
import com.smartcoffeehub.dto.OrderItemResponse;
import com.smartcoffeehub.entity.*;
import com.smartcoffeehub.repository.FoodOrderRepository;
import com.smartcoffeehub.repository.MenuItemRepository;
import com.smartcoffeehub.repository.StaffRepository;
import com.smartcoffeehub.repository.TableBookingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class FoodOrderService {

    @Autowired private FoodOrderRepository foodOrderRepository;
    @Autowired private MenuItemRepository menuItemRepository;
    @Autowired private TableBookingRepository tableBookingRepository;
    @Autowired private StaffRepository staffRepository;
    @Autowired private NotificationService notificationService;
    @Autowired private SimpMessagingTemplate messagingTemplate;

    @Transactional
    public FoodOrder createDineInOrder(Customer customer, Long tableBookingId,
                                       List<OrderItem> orderItems, String specialInstructions) {

        TableBooking booking = tableBookingRepository.findById(tableBookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found with ID: " + tableBookingId));

        // FIX: Validate booking belongs to this customer
        if (!booking.getCustomer().getId().equals(customer.getId())) {
            throw new RuntimeException("This booking does not belong to you.");
        }

        BigDecimal subtotalAmount = BigDecimal.ZERO;

        for (OrderItem item : orderItems) {
            MenuItem menuItem = menuItemRepository.findById(item.getMenuItem().getId())
                    .orElseThrow(() -> new RuntimeException("Menu item not found with ID: " + item.getMenuItem().getId()));

            if (!menuItem.isAvailable()) {
                throw new RuntimeException("Menu item '" + menuItem.getItemName() + "' is not available.");
            }

            BigDecimal subtotal = menuItem.getPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
            item.setUnitPrice(menuItem.getPrice());
            item.setSubtotal(subtotal);
            subtotalAmount = subtotalAmount.add(subtotal);
            item.setMenuItem(menuItem);
        }

        BigDecimal taxRate = new BigDecimal("0.10");
        BigDecimal taxAmount = subtotalAmount.multiply(taxRate);
        BigDecimal totalAmountWithTax = subtotalAmount.add(taxAmount);

        FoodOrder order = new FoodOrder();
        order.setCustomer(customer);
        order.setTableBooking(booking);
        order.setOrderDatetime(LocalDateTime.now());
        order.setTotalAmount(totalAmountWithTax);
        order.setOrderType(FoodOrder.OrderType.DINE_IN);
        order.setSpecialInstructions(specialInstructions);

        for (OrderItem item : orderItems) {
            item.setFoodOrder(order);
        }
        order.setItems(orderItems);

        return foodOrderRepository.save(order);
    }

    public List<FoodOrderResponse> convertOrdersToResponse(List<FoodOrder> orders) {
        return orders.stream().map(this::convertOrderToResponse).collect(Collectors.toList());
    }

    /**
     * FIX 1: customerLastName was never set — now populated.
     * FIX 2: customerId was being set twice (once before null check, once inside) — cleaned up.
     */
    public FoodOrderResponse convertOrderToResponse(FoodOrder order) {
        FoodOrderResponse response = new FoodOrderResponse();
        response.setId(order.getId());

        // FIX: single, null-safe block for customer fields
        if (order.getCustomer() != null) {
            response.setCustomerId(order.getCustomer().getId());
            response.setCustomerFirstName(order.getCustomer().getFirstName());
            response.setCustomerLastName(order.getCustomer().getLastName()); // FIX: was never set
        }

        if (order.getTableBooking() != null) {
            response.setTableBookingId(order.getTableBooking().getId());
            if (order.getTableBooking().getTable() != null) {
                response.setTableNumber(order.getTableBooking().getTable().getTableNumber().longValue());
            }
        }

        response.setOrderDatetime(order.getOrderDatetime());
        response.setTotalAmount(order.getTotalAmount());
        response.setOrderStatus(order.getOrderStatus());
        response.setOrderType(order.getOrderType());
        response.setSpecialInstructions(order.getSpecialInstructions());
        response.setEstimatedReadyTime(order.getEstimatedReadyTime());

        if (order.getChef() != null) {
            response.setChefId(order.getChef().getId());
        }
        if (order.getWaiter() != null) {
            response.setWaiterId(order.getWaiter().getId());
        }

        if (order.getItems() != null) {
            List<OrderItemResponse> itemResponses = order.getItems().stream()
                    .map(item -> {
                        OrderItemResponse itemRes = new OrderItemResponse();
                        itemRes.setId(item.getId());
                        itemRes.setFoodOrderId(item.getFoodOrder().getId());
                        itemRes.setMenuItemId(item.getMenuItem().getId());
                        itemRes.setMenuItemName(item.getMenuItem().getItemName());
                        itemRes.setMenuItemDescription(item.getMenuItem().getDescription());
                        itemRes.setQuantity(item.getQuantity());
                        itemRes.setUnitPrice(item.getUnitPrice());
                        itemRes.setSubtotal(item.getSubtotal());
                        itemRes.setCustomizations(item.getCustomizations());
                        return itemRes;
                    })
                    .collect(Collectors.toList());
            response.setItems(itemResponses);
        }

        return response;
    }

    @Transactional
    public FoodOrder updateOrderStatus(Long orderId, FoodOrder.OrderStatus newStatus, Long staffId) {
        FoodOrder order = foodOrderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found with ID: " + orderId));
        Staff staff = staffRepository.findById(staffId)
                .orElseThrow(() -> new RuntimeException("Staff not found with ID: " + staffId));

        if (staff.getStaffType() == Staff.StaffType.CHEF) {
            if (order.getOrderStatus() == FoodOrder.OrderStatus.PENDING
                    && newStatus == FoodOrder.OrderStatus.IN_PREPARATION) {

                order.setOrderStatus(newStatus);
                order.setChef(staff);
                notificationService.sendNotification(
                        staff.getUser(),
                        "New order #" + order.getId() + " is assigned to you.",
                        Notification.NotificationType.ORDER_CONFIRMED);
                messagingTemplate.convertAndSend("/topic/orders",
                        "Order #" + order.getId() + " is now in preparation by Chef " + staff.getFirstName());

            } else if (order.getOrderStatus() == FoodOrder.OrderStatus.IN_PREPARATION
                    && newStatus == FoodOrder.OrderStatus.READY) {

                order.setOrderStatus(newStatus);
                notificationService.sendNotification(
                        order.getCustomer().getUser(),
                        "Your order #" + order.getId() + " is ready for pickup!",
                        Notification.NotificationType.ORDER_READY);
                messagingTemplate.convertAndSend("/topic/waiters/ready-orders",
                        "Order #" + order.getId() + " is ready to be served.");

            } else {
                throw new RuntimeException("Invalid status transition for Chef. " +
                        "Chef can only move: PENDING → IN_PREPARATION or IN_PREPARATION → READY.");
            }
        } else if (staff.getStaffType() == Staff.StaffType.WAITER) {
            if (order.getOrderStatus() == FoodOrder.OrderStatus.READY
                    && newStatus == FoodOrder.OrderStatus.SERVED) {

                order.setOrderStatus(newStatus);
                order.setWaiter(staff);
                notificationService.sendNotification(
                        order.getCustomer().getUser(),
                        "Your order #" + order.getId() + " has been served.",
                        Notification.NotificationType.ORDER_SERVED);

            } else {
                throw new RuntimeException("Invalid status transition for Waiter. " +
                        "Waiter can only move: READY → SERVED.");
            }
        }

        return foodOrderRepository.save(order);
    }

    @Transactional
    public FoodOrder updateEstimatedReadyTime(Long orderId, LocalDateTime estimatedReadyTime, Long chefId) {
        FoodOrder order = foodOrderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found with ID: " + orderId));

        if (order.getOrderStatus() != FoodOrder.OrderStatus.IN_PREPARATION) {
            throw new RuntimeException("Estimated ready time can only be set for orders in preparation.");
        }

        // FIX: guard against NPE if chef hasn't been assigned yet
        if (order.getChef() == null || !order.getChef().getId().equals(chefId)) {
            throw new RuntimeException("You are not assigned to this order.");
        }

        order.setEstimatedReadyTime(estimatedReadyTime);
        return foodOrderRepository.save(order);
    }

    @Transactional
    public FoodOrder cancelOrder(Long orderId, Customer customer) {
        FoodOrder order = foodOrderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found with ID: " + orderId));

        if (!order.getCustomer().getId().equals(customer.getId())) {
            throw new RuntimeException("You are not authorized to cancel this order.");
        }

        // FIX: clearer status check — also block SERVED orders
        if (order.getOrderStatus() == FoodOrder.OrderStatus.IN_PREPARATION
                || order.getOrderStatus() == FoodOrder.OrderStatus.READY
                || order.getOrderStatus() == FoodOrder.OrderStatus.SERVED) {
            throw new RuntimeException("Order cannot be cancelled at this stage (status: "
                    + order.getOrderStatus() + ").");
        }

        if (order.getOrderStatus() == FoodOrder.OrderStatus.CANCELLED) {
            throw new RuntimeException("Order is already cancelled.");
        }

        order.setOrderStatus(FoodOrder.OrderStatus.CANCELLED);
        return foodOrderRepository.save(order);
    }

    /**
     * FIX: Stale IDs from client can break Hibernate identity tracking.
     * Null out the incoming item IDs so Hibernate treats them as new inserts,
     * then let orphanRemoval delete the old ones via clear().
     */
    @Transactional
    public FoodOrder updateOrderItems(Long orderId, Customer customer, List<OrderItem> updatedItems) {
        FoodOrder order = foodOrderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found with ID: " + orderId));

        if (!order.getCustomer().getId().equals(customer.getId())) {
            throw new RuntimeException("You are not authorized to modify this order.");
        }
        if (order.getOrderStatus() != FoodOrder.OrderStatus.PENDING) {
            throw new RuntimeException("Only pending orders can be modified.");
        }

        // FIX: clear existing items (orphanRemoval will delete them from DB)
        order.getItems().clear();
        // Flush the clear before adding new items to avoid constraint violations
        foodOrderRepository.saveAndFlush(order);

        BigDecimal newSubtotalAmount = BigDecimal.ZERO;
        List<OrderItem> newItems = new ArrayList<>();

        for (OrderItem updatedItem : updatedItems) {
            MenuItem menuItem = menuItemRepository.findById(updatedItem.getMenuItem().getId())
                    .orElseThrow(() -> new RuntimeException(
                            "Menu item not found with ID: " + updatedItem.getMenuItem().getId()));

            if (!menuItem.isAvailable()) {
                throw new RuntimeException("Menu item '" + menuItem.getItemName() + "' is not available.");
            }

            // FIX: null out any stale ID from the client — Hibernate will generate a new one
            updatedItem.setId(null);
            updatedItem.setFoodOrder(order);
            updatedItem.setMenuItem(menuItem);
            updatedItem.setUnitPrice(menuItem.getPrice());
            BigDecimal subtotal = menuItem.getPrice().multiply(BigDecimal.valueOf(updatedItem.getQuantity()));
            updatedItem.setSubtotal(subtotal);
            newSubtotalAmount = newSubtotalAmount.add(subtotal);
            newItems.add(updatedItem);
        }

        order.getItems().addAll(newItems);

        BigDecimal taxRate = new BigDecimal("0.10");
        BigDecimal taxAmount = newSubtotalAmount.multiply(taxRate);
        order.setTotalAmount(newSubtotalAmount.add(taxAmount));

        return foodOrderRepository.save(order);
    }

    public List<FoodOrder> getOrdersByStatus(FoodOrder.OrderStatus status) {
        return foodOrderRepository.findByOrderStatus(status);
    }

    public List<FoodOrder> getOrdersByCustomer(Customer customer) {
        return foodOrderRepository.findByCustomer(customer);
    }

    public Optional<FoodOrder> getOrderById(Long id) {
        return foodOrderRepository.findById(id);
    }

    public List<FoodOrder> getPendingOrdersForChef() {
        return foodOrderRepository.findByOrderStatus(FoodOrder.OrderStatus.PENDING);
    }
}