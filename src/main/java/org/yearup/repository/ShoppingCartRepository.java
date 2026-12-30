package org.yearup.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.yearup.models.CartItem;

import java.util.List;

/**
 * Provides access to the {@code shopping_cart} table, which holds one row for each
 * product in a user's cart.
 */
@Repository
public interface ShoppingCartRepository extends JpaRepository<CartItem, Integer>
{
    /**
     * Returns every cart row for a user.
     *
     * @param userId ID of the cart owner
     * @return the user's cart rows, or an empty list
     */
    List<CartItem> findByUserId(int userId);

    /**
     * Finds the cart row for one product in a user's cart.
     *
     * @param userId ID of the cart owner
     * @param productId ID of the product
     * @return the matching row, or {@code null} if the product is not in the cart
     */
    CartItem findByUserIdAndProductId(int userId, int productId);

    /**
     * Deletes every cart row for a user. The caller must run inside a transaction.
     *
     * @param userId ID of the cart owner
     */
    void deleteByUserId(int userId);
}
