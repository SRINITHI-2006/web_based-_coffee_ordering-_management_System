package com.smartcoffeehub.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class MenuCategoryRequest {
    private String categoryName;
    private String description;
    private int displayOrder;
    @JsonProperty("isActive") // Ensures JSON property matches frontend
    private boolean isActive;

    // Getters and Setters
    public String getCategoryName() { return categoryName; }
    public void setCategoryName(String categoryName) { this.categoryName = categoryName; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public int getDisplayOrder() { return displayOrder; }
    public void setDisplayOrder(int displayOrder) { this.displayOrder = displayOrder; }
    public boolean getIsActive() { return isActive; } // Updated getter
    public void setIsActive(boolean isActive) { this.isActive = isActive; }
}