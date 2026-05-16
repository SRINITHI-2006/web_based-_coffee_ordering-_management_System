package com.smartcoffeehub.controller;

import com.smartcoffeehub.dto.MenuCategoryResponse;
import com.smartcoffeehub.entity.MenuCategory;
import com.smartcoffeehub.entity.MenuItem;
import com.smartcoffeehub.service.MenuCategoryService;
import com.smartcoffeehub.service.MenuItemService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/menu")
public class PublicMenuController {

    @Autowired
    private MenuCategoryService categoryService;
    @Autowired
    private MenuItemService menuItemService;

    //! Endpoint to get only active categories
    @GetMapping("/categories/active")
    public ResponseEntity<List<MenuCategoryResponse>> getActiveCategories() {
        List<MenuCategory> categories = categoryService.getAllCategories().stream()
                .filter(MenuCategory::isActive)
                .toList();
        List<MenuCategoryResponse> responses = categories.stream()
                .map(cat -> {
                    MenuCategoryResponse res = new MenuCategoryResponse();
                    res.setId(cat.getId());
                    res.setCategoryName(cat.getCategoryName());
                    res.setDescription(cat.getDescription());
                    res.setDisplayOrder(cat.getDisplayOrder());
                    res.setActive(cat.isActive());
                    return res;
                })
                .collect(Collectors.toList());
        return ResponseEntity.ok(responses);
    }

    // Public endpoint for all menu items
    @GetMapping("/items")
    public ResponseEntity<List<MenuItem>> getAllItems() {
        List<MenuItem> items = menuItemService.getAllMenuItems();
        return ResponseEntity.ok(items);
    }

    //! Search functionality (returns only available items) customer also can do
    @GetMapping("/items/search")
    public ResponseEntity<List<MenuItem>> searchItems(@RequestParam String query) {
        List<MenuItem> items = menuItemService.searchMenuItems(query).stream()
                .filter(MenuItem::isAvailable)
                .collect(Collectors.toList());
        return ResponseEntity.ok(items);
    }

    //! Filter by category (returns only available items) customer can do
    @GetMapping("/items/byCategory/{categoryId}")
    public ResponseEntity<List<MenuItem>> getItemsByCategoryId(@PathVariable Long categoryId) {
        List<MenuItem> items = menuItemService.getItemsByCategoryId(categoryId).stream()
                .filter(MenuItem::isAvailable)
                .collect(Collectors.toList());
        return ResponseEntity.ok(items);
    }
}