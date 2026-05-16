package com.smartcoffeehub.dto;

import com.smartcoffeehub.entity.Payment;

public class PaymentRequest {
    private Long orderId;
    private Payment.PaymentMethod paymentMethod;

    public Long getOrderId() {
        return orderId;
    }
    public void setOrderId(Long orderId) {
        this.orderId = orderId;
    }
    public Payment.PaymentMethod getPaymentMethod() {
        return paymentMethod;
    }
    public void setPaymentMethod(Payment.PaymentMethod paymentMethod) {
        this.paymentMethod = paymentMethod;
    }
}