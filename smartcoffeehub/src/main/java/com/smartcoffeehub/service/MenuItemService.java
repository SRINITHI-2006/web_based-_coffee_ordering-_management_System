package com.smartcoffeehub.service;

import com.smartcoffeehub.entity.MenuItem;
import com.smartcoffeehub.repository.MenuItemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class MenuItemService {
    @Autowired
    private MenuItemRepository itemRepository;

    public MenuItem saveMenuItem(MenuItem item) {
        return itemRepository.save(item);
    }

    public Optional<MenuItem> getMenuItemById(Long id) {
        return itemRepository.findById(id);
    }

    public List<MenuItem> getAllMenuItems() {
        return itemRepository.findAll();
    }

    // Soft delete functionality
    public void softDeleteMenuItem(Long id) {
        MenuItem item = itemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Menu item not found with id: " + id));
        item.setAvailable(false);
        itemRepository.save(item);
    }

    // Search functionality
    public List<MenuItem> searchMenuItems(String query) {
        return itemRepository.searchByQuery(query);
    }

    public List<MenuItem> getItemsByCategoryId(Long categoryId) {
        return itemRepository.findByCategory_Id(categoryId);
    }
}