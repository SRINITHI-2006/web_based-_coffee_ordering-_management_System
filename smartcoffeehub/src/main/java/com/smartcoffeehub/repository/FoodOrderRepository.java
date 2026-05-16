package com.smartcoffeehub.repository;

import com.smartcoffeehub.entity.Customer;
import com.smartcoffeehub.entity.FoodOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FoodOrderRepository extends JpaRepository<FoodOrder, Long> {
    List<FoodOrder> findByOrderStatus(FoodOrder.OrderStatus status);
    List<FoodOrder> findByCustomer(Customer customer);
}