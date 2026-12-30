package org.yearup.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.yearup.models.Order;

import java.util.List;

/**
 * Provides access to the {@code orders} table.
 */
@Repository
public interface OrderRepository extends JpaRepository<Order, Integer> {
    /**
     * Returns a user's orders, newest first. Orders placed at the same time are sorted
     * by descending order ID.
     *
     * @param userId ID of the user who placed the orders
     * @return the user's orders, or an empty list
     */
    List<Order> findByUserIdOrderByDateDescOrderIdDesc(int userId);
}
