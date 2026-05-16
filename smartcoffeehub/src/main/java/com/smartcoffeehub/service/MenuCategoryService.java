package com.smartcoffeehub.service;

import com.smartcoffeehub.entity.MenuCategory;
import com.smartcoffeehub.repository.MenuCategoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class MenuCategoryService {
    @Autowired
    private MenuCategoryRepository categoryRepository;

    public MenuCategory saveCategory(MenuCategory category) {
        return categoryRepository.save(category);
    }

    public Optional<MenuCategory> getCategoryById(Long id) {
        return categoryRepository.findById(id);
    }

    public List<MenuCategory> getAllCategories() {
        return categoryRepository.findAll();
    }

    // Soft delete functionality
    public void softDeleteCategory(Long id) {
        MenuCategory category = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found with id: " + id));
        category.setActive(false);
        categoryRepository.save(category);
    }
}