package org.yearup.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Represents one past order with its shipping details and calculated total.
 *
 * @param orderId generated order ID
 * @param date local date and time recorded at checkout
 * @param address street address saved with the order
 * @param city shipping city
 * @param state shipping state
 * @param zip shipping postal code
 * @param shippingAmount shipping charge for this order
 * @param total sum of discounted line totals plus shipping
 * @param items products purchased in this order
 */
public record OrderHistoryDto(int orderId, LocalDateTime date, String address, String city, String state,
                              String zip, BigDecimal shippingAmount, BigDecimal total, List<OrderItemDto> items) {

}