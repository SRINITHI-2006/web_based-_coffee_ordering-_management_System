package com.smartcoffeehub.controller;

import com.smartcoffeehub.dto.PaymentResponse;
import com.smartcoffeehub.entity.MenuItem;
import com.smartcoffeehub.entity.MenuCategory;
import com.smartcoffeehub.entity.Payment;
import com.smartcoffeehub.entity.RestaurantTable;
import com.smartcoffeehub.service.MenuCategoryService;
import com.smartcoffeehub.service.MenuItemService;
import com.smartcoffeehub.service.PaymentService;
import com.smartcoffeehub.service.RestaurantTableService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/admin")
public class AdminController {

    @Autowired
    private RestaurantTableService tableService;

    @Autowired
    private MenuCategoryService categoryService;

    @Autowired
    private MenuItemService menuItemService;

    @Autowired
    private PaymentService paymentService;

    // ── Menu Categories ──────────────────────────────────────────────────────

    @PostMapping("/menu/categories/add")
    public ResponseEntity<?> addCategory(@RequestBody MenuCategory category) {
        try {
            MenuCategory savedCategory = categoryService.saveCategory(category);
            return ResponseEntity.ok(savedCategory);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to add category: " + e.getMessage());
        }
    }

    @PutMapping("/menu/categories/update/{id}")
    public ResponseEntity<?> updateCategory(@PathVariable Long id,
                                             @RequestBody MenuCategory updatedCategory) {
        try {
            MenuCategory category = categoryService.getCategoryById(id)
                    .orElseThrow(() -> new RuntimeException("Category not found with id: " + id));
            category.setCategoryName(updatedCategory.getCategoryName());
            category.setDescription(updatedCategory.getDescription());
            category.setDisplayOrder(updatedCategory.getDisplayOrder());
            category.setActive(updatedCategory.isActive());
            return ResponseEntity.ok(categoryService.saveCategory(category));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to update category: " + e.getMessage());
        }
    }

    @GetMapping("/menu/categories")
    public ResponseEntity<?> getAllCategories() {
        try {
            return ResponseEntity.ok(categoryService.getAllCategories());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to get categories: " + e.getMessage());
        }
    }

    @DeleteMapping("/menu/categories/delete/{id}")
    public ResponseEntity<?> softDeleteCategory(@PathVariable Long id) {
        try {
            categoryService.softDeleteCategory(id);
            return ResponseEntity.ok("Category with ID " + id + " soft deleted successfully.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to soft delete category: " + e.getMessage());
        }
    }

    // ── Menu Items ───────────────────────────────────────────────────────────

    /**
     * FIX: Original code silently ignored a missing category and returned an item
     * with a potentially detached/stale category. Now it throws if category not found.
     */
    @PostMapping("/menu/items/add")
    public ResponseEntity<?> addMenuItem(@RequestBody MenuItem item) {
        try {
            // Validate category exists before saving
            if (item.getCategory() == null || item.getCategory().getId() == null) {
                return ResponseEntity.badRequest().body("category.id is required.");
            }
            MenuCategory category = categoryService.getCategoryById(item.getCategory().getId())
                    .orElseThrow(() -> new RuntimeException(
                            "Category not found with id: " + item.getCategory().getId()));
            item.setCategory(category);

            MenuItem savedItem = menuItemService.saveMenuItem(item);
            return ResponseEntity.ok(savedItem);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to add menu item: " + e.getMessage());
        }
    }

    @PutMapping("/menu/items/update/{id}")
    public ResponseEntity<?> updateMenuItem(@PathVariable Long id,
                                             @RequestBody MenuItem updatedItem) {
        try {
            MenuItem item = menuItemService.getMenuItemById(id)
                    .orElseThrow(() -> new RuntimeException("Menu item not found with id: " + id));

            // Validate category if provided
            if (updatedItem.getCategory() != null && updatedItem.getCategory().getId() != null) {
                MenuCategory category = categoryService.getCategoryById(updatedItem.getCategory().getId())
                        .orElseThrow(() -> new RuntimeException(
                                "Category not found with id: " + updatedItem.getCategory().getId()));
                item.setCategory(category);
            }

            item.setItemName(updatedItem.getItemName());
            item.setDescription(updatedItem.getDescription());
            item.setPrice(updatedItem.getPrice());
            item.setPreparationTime(updatedItem.getPreparationTime());
            item.setImageUrl(updatedItem.getImageUrl());
            item.setAvailable(updatedItem.isAvailable());

            return ResponseEntity.ok(menuItemService.saveMenuItem(item));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to update menu item: " + e.getMessage());
        }
    }

    @GetMapping("/menu/items")
    public ResponseEntity<?> getAllMenuItems() {
        try {
            return ResponseEntity.ok(menuItemService.getAllMenuItems());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to get menu items: " + e.getMessage());
        }
    }

    @DeleteMapping("/menu/items/delete/{id}")
    public ResponseEntity<?> softDeleteMenuItem(@PathVariable Long id) {
        try {
            menuItemService.softDeleteMenuItem(id);
            return ResponseEntity.ok("Menu item with ID " + id + " soft deleted successfully.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to soft delete menu item: " + e.getMessage());
        }
    }

    // ── Tables ───────────────────────────────────────────────────────────────

    @PostMapping("/tables/add")
    public ResponseEntity<?> addTable(@RequestBody RestaurantTable table) {
        try {
            return ResponseEntity.ok(tableService.addTable(table));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to add table: " + e.getMessage());
        }
    }

    @PutMapping("/tables/update/{id}")
    public ResponseEntity<?> updateTable(@PathVariable Long id,
                                          @RequestBody RestaurantTable table) {
        try {
            return ResponseEntity.ok(tableService.updateTable(id, table));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to update table: " + e.getMessage());
        }
    }

    @GetMapping("/tables")
    public ResponseEntity<List<RestaurantTable>> getAllTables() {
        return ResponseEntity.ok(tableService.getAllTables());
    }

    @GetMapping("/tables/{id}")
    public ResponseEntity<?> getTable(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(tableService.getTableById(id));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Table not found: " + e.getMessage());
        }
    }

    // ── Payments ─────────────────────────────────────────────────────────────

    @GetMapping("/payments")
    public ResponseEntity<List<PaymentResponse>> getAllPayments() {
        return ResponseEntity.ok(paymentService.getAllPayments());
    }
}