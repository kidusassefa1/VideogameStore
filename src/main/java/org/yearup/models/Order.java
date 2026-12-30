package org.yearup.models;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Stores the customer ID, checkout time, shipping address and shipping charge for
 * one order. Purchased items reference this order by ID.
 */
@Entity
@Table(name = "orders")
public class Order {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "order_id")
    private int orderId;

    @Column(name = "user_id")
    private int userId;

    @Column(name = "date")
    private LocalDateTime date;

    private String address;
    private String city;
    private String state;
    private String zip;

    @Column(name = "shipping_amount")
    private BigDecimal shippingAmount = BigDecimal.ZERO;

    /**
     * Creates an empty order with a shipping amount of zero.
     */
    public Order() {
    }

    /**
     * Returns the generated order ID.
     *
     * @return the order ID
     */
    public int getOrderId() {
        return orderId;
    }

    /**
     * Sets the order ID.
     *
     * @param orderId the order ID
     */
    public void setOrderId(int orderId) {
        this.orderId = orderId;
    }

    /**
     * Returns the ID of the user who placed the order.
     *
     * @return the customer's user ID
     */
    public int getUserId() {
        return userId;
    }

    /**
     * Sets the ID of the user who placed the order.
     *
     * @param userId the customer's user ID
     */
    public void setUserId(int userId) {
        this.userId = userId;
    }

    /**
     * Returns the local date and time of checkout.
     *
     * @return the order date
     */
    public LocalDateTime getDate() {
        return date;
    }

    /**
     * Sets the local date and time of checkout.
     *
     * @param date the order date
     */
    public void setDate(LocalDateTime date) {
        this.date = date;
    }

    /**
     * Returns the shipping street address.
     *
     * @return the street address
     */
    public String getAddress() {
        return address;
    }

    /**
     * Sets the shipping street address.
     *
     * @param address the street address
     */
    public void setAddress(String address) {
        this.address = address;
    }

    /**
     * Returns the shipping city.
     *
     * @return the city
     */
    public String getCity() {
        return city;
    }

    /**
     * Sets the shipping city.
     *
     * @param city the city
     */
    public void setCity(String city) {
        this.city = city;
    }

    /**
     * Returns the shipping state.
     *
     * @return the state
     */
    public String getState() {
        return state;
    }

    /**
     * Sets the shipping state.
     *
     * @param state the state
     */
    public void setState(String state) {
        this.state = state;
    }

    /**
     * Returns the shipping postal code.
     *
     * @return the postal code
     */
    public String getZip() {
        return zip;
    }

    /**
     * Sets the shipping postal code.
     *
     * @param zip the postal code
     */
    public void setZip(String zip) {
        this.zip = zip;
    }

    /**
     * Returns the shipping charge for the order.
     *
     * @return the shipping amount, which defaults to zero
     */
    public BigDecimal getShippingAmount() {
        return shippingAmount;
    }

    /**
     * Sets the shipping charge for the order.
     *
     * @param shippingAmount the shipping amount
     */
    public void setShippingAmount(BigDecimal shippingAmount) {
        this.shippingAmount = shippingAmount;
    }
}
