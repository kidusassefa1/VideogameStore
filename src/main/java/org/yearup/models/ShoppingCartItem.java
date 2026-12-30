package org.yearup.models;

import com.fasterxml.jackson.annotation.JsonIgnore;

import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * Combines a product with its cart quantity and fractional discount for display and
 * pricing.
 */
public class ShoppingCartItem
{
    private Product product = null;
    private int quantity = 1;
    private BigDecimal discountPercent = BigDecimal.ZERO;

    /**
     * Returns the product in this cart line.
     *
     * @return the product, or {@code null} if none is assigned
     */
    public Product getProduct()
    {
        return product;
    }

    /**
     * Sets the product in this cart line.
     *
     * @param product the product
     */
    public void setProduct(Product product)
    {
        this.product = product;
    }

    /**
     * Returns the number of units.
     *
     * @return the quantity, which defaults to one
     */
    public int getQuantity()
    {
        return quantity;
    }

    /**
     * Sets the number of units.
     *
     * @param quantity the quantity
     */
    public void setQuantity(int quantity)
    {
        this.quantity = quantity;
    }

    /**
     * Returns the fractional discount, where {@code 0.10} means ten percent off.
     *
     * @return the discount, which defaults to zero
     */
    public BigDecimal getDiscountPercent()
    {
        return discountPercent;
    }

    /**
     * Sets the fractional discount, where {@code 0.10} means ten percent off.
     *
     * @param discountPercent the discount
     */
    public void setDiscountPercent(BigDecimal discountPercent)
    {
        this.discountPercent = discountPercent;
    }

    /**
     * Returns the ID of the assigned product. Left out of the JSON response.
     *
     * @return the product ID
     * @throws NullPointerException if no product is assigned
     */
    @JsonIgnore
    public int getProductId()
    {
        return this.product.getProductId();
    }

    /**
     * Multiplies unit price by quantity and applies the fractional discount. For
     * example, {@code 0.10} represents ten percent off.
     *
     * @return the discounted amount rounded to two decimal places using half-up rounding
     */
    public BigDecimal getLineTotal()
    {
        BigDecimal basePrice = product.getPrice();
        BigDecimal subTotal = basePrice.multiply(BigDecimal.valueOf(this.quantity));
        BigDecimal discountAmount = subTotal.multiply(discountPercent);

        return subTotal.subtract(discountAmount).setScale(2, RoundingMode.HALF_UP);
    }
}
