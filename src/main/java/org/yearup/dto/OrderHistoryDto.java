package org.yearup.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record OrderHistoryDto(int orderId, LocalDateTime date, String address, String city, String state,
                              String zip, BigDecimal shippingAmount, BigDecimal total, List<OrderItemDto> items) {

}