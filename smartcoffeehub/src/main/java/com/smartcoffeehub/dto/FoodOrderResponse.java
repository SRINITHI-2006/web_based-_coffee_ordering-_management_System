package com.smartcoffeehub.dto;

import com.smartcoffeehub.entity.FoodOrder;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
public class FoodOrderResponse {
    private Long id;
    private Long customerId;
    private String customerFirstName;
    private String customerLastName;
    private Long tableBookingId;
    private Long tableNumber;
    private LocalDateTime orderDatetime;
    private BigDecimal totalAmount;
    private FoodOrder.OrderStatus orderStatus;
    private FoodOrder.OrderType orderType;
    private Long chefId;
    private Long waiterId;
    private String specialInstructions;
    private LocalDateTime estimatedReadyTime;
    private List<OrderItemResponse> items;

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getCustomerId() { return customerId; }
    public void setCustomerId(Long customerId) { this.customerId = customerId; }
    public String getCustomerFirstName() { return customerFirstName; }
    public void setCustomerFirstName(String customerFirstName) { this.customerFirstName = customerFirstName; }
    public String getCustomerLastName() { return customerLastName; }
    public void setCustomerLastName(String customerLastName) { this.customerLastName = customerLastName; }
    public Long getTableBookingId() { return tableBookingId; }
    public void setTableBookingId(Long tableBookingId) { this.tableBookingId = tableBookingId; }
    public Long getTableNumber() { return tableNumber; }
    public void setTableNumber(Long tableNumber) { this.tableNumber = tableNumber; }
    public LocalDateTime getOrderDatetime() { return orderDatetime; }
    public void setOrderDatetime(LocalDateTime orderDatetime) { this.orderDatetime = orderDatetime; }
    public BigDecimal getTotalAmount() { return totalAmount; }
    public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }
    public FoodOrder.OrderStatus getOrderStatus() { return orderStatus; }
    public void setOrderStatus(FoodOrder.OrderStatus orderStatus) { this.orderStatus = orderStatus; }
    public FoodOrder.OrderType getOrderType() { return orderType; }
    public void setOrderType(FoodOrder.OrderType orderType) { this.orderType = orderType; }
    public Long getChefId() { return chefId; }
    public void setChefId(Long chefId) { this.chefId = chefId; }
    public Long getWaiterId() { return waiterId; }
    public void setWaiterId(Long waiterId) { this.waiterId = waiterId; }
    public String getSpecialInstructions() { return specialInstructions; }
    public void setSpecialInstructions(String specialInstructions) { this.specialInstructions = specialInstructions; }
    public LocalDateTime getEstimatedReadyTime() { return estimatedReadyTime; }
    public void setEstimatedReadyTime(LocalDateTime estimatedReadyTime) { this.estimatedReadyTime = estimatedReadyTime; }
    public List<OrderItemResponse> getItems() { return items; }
    public void setItems(List<OrderItemResponse> items) { this.items = items; }
}