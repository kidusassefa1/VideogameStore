package org.yearup.controllers;

import org.junit.jupiter.api.Test;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.yearup.dto.OrderHistoryDto;
import org.yearup.dto.OrderItemDto;
import org.yearup.exceptions.EmptyCartException;
import org.yearup.exceptions.ProfileNotFoundException;
import org.yearup.models.Order;
import org.yearup.service.OrderService;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import static org.hamcrest.Matchers.hasSize;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(OrdersController.class)
@Import(ControllerTestBase.SecurityTestConfig.class)
class OrdersControllerTest extends ControllerTestBase
{
    @MockitoBean
    private OrderService orderService;

    // ---------- Read ----------

    @Test
    void getOrderHistory_shouldReturnTheSignedInUsersOrders() throws Exception
    {
        // ARRANGE
        OrderItemDto item = new OrderItemDto(5, "Xbox Controller", 2, new BigDecimal("59.99"), new BigDecimal("119.98"), "xbox.jpg");
        OrderHistoryDto order = new OrderHistoryDto(12, LocalDateTime.of(2026, 12, 30, 10, 15), "1 Engine Way", "Dallas", "TX", "75001",
                BigDecimal.ZERO, new BigDecimal("119.98"), List.of(item));
        when(orderService.getOrderHistory(USER_ID)).thenReturn(List.of(order));

        // ACT + ASSERT
        mockMvc.perform(get("/orders").with(asUser()))
               .andExpect(status().isOk())
               .andExpect(jsonPath("$", hasSize(1)))
               .andExpect(jsonPath("$[0].orderId").value(12))
               .andExpect(jsonPath("$[0].date").value("2026-12-30T10:15:00"))
               .andExpect(jsonPath("$[0].total").value(119.98))
               .andExpect(jsonPath("$[0].items[0].name").value("Xbox Controller"))
               .andExpect(jsonPath("$[0].items[0].quantity").value(2));

        verify(orderService).getOrderHistory(USER_ID);
    }

    @Test
    void getOrderHistory_whenUserHasNoOrders_shouldReturnEmptyList() throws Exception
    {
        // ARRANGE
        when(orderService.getOrderHistory(USER_ID)).thenReturn(List.of());

        // ACT + ASSERT
        mockMvc.perform(get("/orders").with(asUser()))
               .andExpect(status().isOk())
               .andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void getOrderHistory_withoutSigningIn_shouldReturn401() throws Exception
    {
        mockMvc.perform(get("/orders"))
               .andExpect(status().isUnauthorized());

        verify(orderService, never()).getOrderHistory(anyInt());
    }

    // ---------- Create ----------

    @Test
    void checkout_shouldReturn201WithTheNewOrder() throws Exception
    {
        // ARRANGE
        Order order = new Order();
        order.setOrderId(13);
        order.setUserId(USER_ID);
        order.setAddress("1 Engine Way");
        order.setCity("Dallas");
        when(orderService.checkout(USER_ID)).thenReturn(order);

        // ACT + ASSERT
        mockMvc.perform(post("/orders").with(asUser()))
               .andExpect(status().isCreated())
               .andExpect(jsonPath("$.orderId").value(13))
               .andExpect(jsonPath("$.userId").value(USER_ID))
               .andExpect(jsonPath("$.address").value("1 Engine Way"));

        verify(orderService).checkout(USER_ID);
    }

    @Test
    void checkout_whenCartIsEmpty_shouldReturn409WithMessage() throws Exception
    {
        // ARRANGE
        when(orderService.checkout(USER_ID)).thenThrow(new EmptyCartException());

        // ACT + ASSERT
        mockMvc.perform(post("/orders").with(asUser()))
               .andExpect(status().isConflict())
               .andExpect(jsonPath("$.message").value("Shopping cart is empty"));
    }

    @Test
    void checkout_whenUserHasNoProfile_shouldReturn404() throws Exception
    {
        // ARRANGE
        when(orderService.checkout(USER_ID)).thenThrow(new ProfileNotFoundException(USER_ID));

        // ACT + ASSERT
        mockMvc.perform(post("/orders").with(asUser()))
               .andExpect(status().isNotFound());
    }

    @Test
    void checkout_withoutSigningIn_shouldReturn401() throws Exception
    {
        mockMvc.perform(post("/orders"))
               .andExpect(status().isUnauthorized());

        verify(orderService, never()).checkout(anyInt());
    }
}
