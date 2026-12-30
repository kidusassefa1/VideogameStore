package org.yearup.dto;

import java.math.BigDecimal;

/**
 * Represents one purchased product in the order history response.
 *
 * @param productId catalog product ID
 * @param name current catalog name or a fallback label
 * @param quantity number of units purchased
 * @param salesPrice unit price recorded at checkout before discount
 * @param lineTotal discounted price for all units, rounded to two decimal places
 * @param imageUrl current catalog image filename or a fallback filename
 */
public record OrderItemDto(int productId, String name, int quantity, BigDecimal salesPrice,
                           BigDecimal lineTotal, String imageUrl) {

}