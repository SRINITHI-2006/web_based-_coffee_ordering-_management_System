package com.smartcoffeehub.service;

import com.smartcoffeehub.entity.RestaurantTable;
import com.smartcoffeehub.repository.RestaurantTableRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RestaurantTableService {

    @Autowired
    private RestaurantTableRepository repository;

    // Add new table
    public RestaurantTable addTable(RestaurantTable table) {
        if (repository.existsByTableNumber(table.getTableNumber())) {
            throw new RuntimeException("Table number already exists!");
        }
        return repository.save(table);
    }

    // Update table info
    public RestaurantTable updateTable(Long id, RestaurantTable tableRequest) {
        RestaurantTable table = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Table not found with id: " + id));

        table.setSeatingCapacity(tableRequest.getSeatingCapacity());
        table.setLocationZone(tableRequest.getLocationZone());
        table.setIsAvailable(tableRequest.getIsAvailable());
        table.setTableType(tableRequest.getTableType());

        return repository.save(table);
    }

    // Get all tables
    public List<RestaurantTable> getAllTables() {
        return repository.findAll();
    }

    // Get by Id
    public RestaurantTable getTableById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Table not found with id: " + id));
    }
}