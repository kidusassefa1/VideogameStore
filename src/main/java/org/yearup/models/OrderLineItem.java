package org.yearup.models;

import jakarta.persistence.*;
import java.math.BigDecimal;

/**
 * Stores the quantity, unit price and fractional discount for one product at
 * checkout. A later catalog price change leaves this price unchanged.
 */
@Entity
@Table(name = "order_line_items")
public class OrderLineItem
{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "order_line_item_id")
    private int orderLineItemId;

    @Column(name = "order_id")
    private int orderId;

    @Column(name = "product_id")
    private int productId;

    @Column(name = "sales_price")
    private BigDecimal salesPrice;

    private int quantity;

    private BigDecimal discount = BigDecimal.ZERO;

    /**
     * Creates an empty line item with a discount of zero.
     */
    public OrderLineItem() {

    }

    /**
     * Returns the generated line item ID.
     *
     * @return the line item ID
     */
    public int getOrderLineItemId() {
        return orderLineItemId;
    }

    /**
     * Sets the line item ID.
     *
     * @param orderLineItemId the line item ID
     */
    public void setOrderLineItemId(int orderLineItemId) {
        this.orderLineItemId = orderLineItemId;
    }

    /**
     * Returns the ID of the order this line belongs to.
     *
     * @return the order ID
     */
    public int getOrderId() {
        return orderId;
    }

    /**
     * Sets the ID of the order this line belongs to.
     *
     * @param orderId the order ID
     */
    public void setOrderId(int orderId) {
        this.orderId = orderId;
    }

    /**
     * Returns the ID of the purchased product.
     *
     * @return the product ID
     */
    public int getProductId() {
        return productId;
    }

    /**
     * Sets the ID of the purchased product.
     *
     * @param productId the product ID
     */
    public void setProductId(int productId) {
        this.productId = productId;
    }

    /**
     * Returns the unit price at checkout, before discount.
     *
     * @return the unit sales price
     */
    public BigDecimal getSalesPrice() {
        return salesPrice;
    }

    /**
     * Sets the unit price at checkout, before discount.
     *
     * @param salesPrice the unit sales price
     */
    public void setSalesPrice(BigDecimal salesPrice) {
        this.salesPrice = salesPrice;
    }

    /**
     * Returns the number of units purchased.
     *
     * @return the quantity
     */
    public int getQuantity() {
        return quantity;
    }

    /**
     * Sets the number of units purchased.
     *
     * @param quantity the quantity
     */
    public void setQuantity(int quantity) {
        this.quantity = quantity;
    }

    /**
     * Returns the fractional discount, where {@code 0.10} means ten percent off.
     *
     * @return the discount, which defaults to zero
     */
    public BigDecimal getDiscount() {
        return discount;
    }

    /**
     * Sets the fractional discount, where {@code 0.10} means ten percent off.
     *
     * @param discount the discount
     */
    public void setDiscount(BigDecimal discount) {
        this.discount = discount;
    }
}
