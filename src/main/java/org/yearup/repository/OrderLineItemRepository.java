package org.yearup.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.yearup.models.OrderLineItem;

import java.util.List;

/**
 * Provides access to the {@code order_line_items} table.
 */
@Repository
public interface OrderLineItemRepository extends JpaRepository<OrderLineItem, Integer> {
    /**
     * Loads the line items of several orders with one query.
     *
     * @param orderIds IDs of the orders to load
     * @return line items belonging to any of the orders, in no particular order
     */
    List<OrderLineItem> findByOrderIdIn(List<Integer> orderIds);
}
