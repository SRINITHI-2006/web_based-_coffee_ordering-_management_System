package com.smartcoffeehub.repository;

import com.smartcoffeehub.entity.MenuItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface MenuItemRepository extends JpaRepository<MenuItem, Long> {
    List<MenuItem> findByCategory_Id(Long categoryId);

    @Query("SELECT i FROM MenuItem i WHERE LOWER(i.itemName) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(i.description) LIKE LOWER(CONCAT('%', :query, '%'))")
    List<MenuItem> searchByQuery(String query);
}