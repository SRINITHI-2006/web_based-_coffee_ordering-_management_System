package com.smartcoffeehub.controller;

import com.smartcoffeehub.entity.RestaurantTable;
import com.smartcoffeehub.service.RestaurantTableService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/tables")
public class PublicTableController {

    @Autowired
    private RestaurantTableService tableService;

    // This endpoint is for all users (e.g., customers)
    @GetMapping("/all")
    public ResponseEntity<List<RestaurantTable>> getAllPublicTables() {
        // You can return only available tables for the customer
        List<RestaurantTable> allTables = tableService.getAllTables();
        List<RestaurantTable> availableTables = allTables.stream()
                .filter(RestaurantTable::getIsAvailable)
                .collect(Collectors.toList());
        return ResponseEntity.ok(availableTables);
    }
}