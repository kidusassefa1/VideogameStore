package org.yearup.models;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

/**
 * Groups cart items by product ID and computes the total from their discounted line
 * amounts.
 */
public class ShoppingCart
{
    private Map<Integer, ShoppingCartItem> items = new HashMap<>();

    /**
     * Returns the cart's items keyed by product ID. Changes to the map change the cart.
     *
     * @return the items, or an empty map
     */
    public Map<Integer, ShoppingCartItem> getItems()
    {
        return items;
    }

    /**
     * Replaces all items in the cart.
     *
     * @param items items keyed by product ID
     */
    public void setItems(Map<Integer, ShoppingCartItem> items)
    {
        this.items = items;
    }

    /**
     * Checks whether a product is in the cart.
     *
     * @param productId ID of the product
     * @return {@code true} if the cart holds the product
     */
    public boolean contains(int productId)
    {
        return items.containsKey(productId);
    }

    /**
     * Stores an item under its product ID. Adding the same ID again replaces the
     * previous entry.
     *
     * @param item cart item with its product already assigned
     */
    public void add(ShoppingCartItem item)
    {
        items.put(item.getProductId(), item);
    }

    /**
     * Returns the item for one product.
     *
     * @param productId ID of the product
     * @return the item, or {@code null} if the product is not in the cart
     */
    public ShoppingCartItem get(int productId)
    {
        return items.get(productId);
    }

    /**
     * Sums the discounted line totals of all products in the cart.
     *
     * @return the subtotal before shipping, or zero for an empty cart
     */
    public BigDecimal getTotal()
    {
        BigDecimal total = items.values()
                            .stream()
                            .map(ShoppingCartItem::getLineTotal)
                            .reduce(BigDecimal.ZERO, BigDecimal::add);

        return total;
    }

}
