package org.yearup.models;

import jakarta.persistence.*;

/**
 * Stores the quantity of one product in one user’s cart. The product ID links this
 * row to the current catalog entry.
 */
@Entity
@Table(name = "shopping_cart")
public class CartItem
{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "cart_item_id")
    private int cartItemId;

    @Column(name = "user_id")
    private int userId;

    @Column(name = "product_id")
    private int productId;

    @Column(name = "quantity")
    private int quantity = 1;

    /**
     * Returns the generated ID of this cart row.
     *
     * @return the cart row ID
     */
    public int getCartItemId()
    {
        return cartItemId;
    }

    /**
     * Sets the ID of this cart row.
     *
     * @param cartItemId the cart row ID
     */
    public void setCartItemId(int cartItemId)
    {
        this.cartItemId = cartItemId;
    }

    /**
     * Returns the ID of the cart owner.
     *
     * @return the owner's user ID
     */
    public int getUserId()
    {
        return userId;
    }

    /**
     * Sets the ID of the cart owner.
     *
     * @param userId the owner's user ID
     */
    public void setUserId(int userId)
    {
        this.userId = userId;
    }

    /**
     * Returns the ID of the product in this row.
     *
     * @return the product ID
     */
    public int getProductId()
    {
        return productId;
    }

    /**
     * Sets the ID of the product in this row.
     *
     * @param productId the product ID
     */
    public void setProductId(int productId)
    {
        this.productId = productId;
    }

    /**
     * Returns the number of units in the cart.
     *
     * @return the quantity, which defaults to one
     */
    public int getQuantity()
    {
        return quantity;
    }

    /**
     * Sets the number of units in the cart.
     *
     * @param quantity the new quantity
     */
    public void setQuantity(int quantity)
    {
        this.quantity = quantity;
    }
}
