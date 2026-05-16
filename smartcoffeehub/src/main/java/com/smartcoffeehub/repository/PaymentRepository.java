package com.smartcoffeehub.repository;

import com.smartcoffeehub.entity.Customer;
import com.smartcoffeehub.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {
    Optional<Payment> findByGatewayOrderId(String gatewayOrderId);
    List<Payment> findByFoodOrder_Customer(Customer customer);

    /** Used for idempotency: find existing payment for an order with a specific status. */
    Optional<Payment> findByFoodOrder_IdAndPaymentStatus(Long foodOrderId, Payment.PaymentStatus paymentStatus);

    /** Quick existence check to guard against re-paying a completed order. */
    boolean existsByFoodOrder_IdAndPaymentStatus(Long foodOrderId, Payment.PaymentStatus paymentStatus);
}
