package com.smartcoffeehub.service;

import com.smartcoffeehub.entity.Customer;
import com.smartcoffeehub.entity.User;
import com.smartcoffeehub.repository.CustomerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class CustomerService {

    @Autowired
    private CustomerRepository customerRepository;

    public Customer saveCustomer(Customer customer, User user) {
        customer.setUser(user);
        customer.setEmail(user.getEmail()); // sync with User email
        return customerRepository.save(customer);
    }

    public Customer getCustomerByUserId(Long userId) {
        return customerRepository.findByUserId(userId);
    }
}