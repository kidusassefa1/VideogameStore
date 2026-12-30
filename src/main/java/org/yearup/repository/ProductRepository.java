package org.yearup.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.yearup.models.Product;

import java.util.List;

/**
 * Provides access to the {@code products} table.
 */
@Repository
public interface ProductRepository extends JpaRepository<Product, Integer>
{
    /**
     * Returns every product in one category.
     *
     * @param categoryId ID of the category
     * @return the category's products, or an empty list
     */
    List<Product> findByCategoryId(int categoryId);
}
