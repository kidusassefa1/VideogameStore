package org.yearup.dto;

import java.math.BigDecimal;

public record OrderItemDto(int productId, String name, int quantity, BigDecimal salesPrice,
                           BigDecimal lineTotal, String imageUrl) {

}