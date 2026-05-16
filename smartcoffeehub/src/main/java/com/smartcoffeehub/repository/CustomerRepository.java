package com.smartcoffeehub.repository;

import com.smartcoffeehub.entity.Customer;
import com.smartcoffeehub.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CustomerRepository extends JpaRepository<Customer, Long> {
    Customer findByUserId(Long userId);
    Optional<Customer> findByUser(User user);
}
