package org.yearup.controllers;

import org.junit.jupiter.api.Test;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.yearup.exceptions.CartItemNotFoundException;
import org.yearup.exceptions.InvalidQuantityException;
import org.yearup.exceptions.ProductNotFoundException;
import org.yearup.models.Product;
import org.yearup.models.ShoppingCart;
import org.yearup.models.ShoppingCartItem;
import org.yearup.service.ShoppingCartService;

import java.math.BigDecimal;

import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ShoppingCartController.class)
@Import(ControllerTestBase.SecurityTestConfig.class)
class ShoppingCartControllerTest extends ControllerTestBase
{
    @MockitoBean
    private ShoppingCartService shoppingCartService;

    private static ShoppingCart cartWith(int productId, int quantity)
    {
        ShoppingCartItem item = new ShoppingCartItem();
        item.setProduct(new Product(productId, "Xbox Controller", new BigDecimal("59.99"), 3, "Wireless", "Controller", 50, true, "xbox.jpg"));
        item.setQuantity(quantity);

        ShoppingCart cart = new ShoppingCart();
        cart.add(item);
        return cart;
    }

    // ---------- Read ----------

    @Test
    void getCart_shouldReturnTheSignedInUsersCart() throws Exception
    {
        // ARRANGE
        when(shoppingCartService.getByUserId(USER_ID)).thenReturn(cartWith(5, 2));

        // ACT + ASSERT
        mockMvc.perform(get("/cart").with(asUser()))
               .andExpect(status().isOk())
               .andExpect(jsonPath("$.items['5'].quantity").value(2))
               .andExpect(jsonPath("$.items['5'].product.name").value("Xbox Controller"))
               .andExpect(jsonPath("$.items['5'].lineTotal").value(119.98))
               .andExpect(jsonPath("$.total").value(119.98));

        verify(shoppingCartService).getByUserId(USER_ID);
    }

    @Test
    void getCart_withoutSigningIn_shouldReturn401() throws Exception
    {
        mockMvc.perform(get("/cart"))
               .andExpect(status().isUnauthorized());

        verify(shoppingCartService, never()).getByUserId(anyInt());
    }

    @Test
    void getCart_withAnInvalidToken_shouldReturn401() throws Exception
    {
        // tokenProvider.validateToken returns false for any token that was not set up
        mockMvc.perform(get("/cart").header("Authorization", "Bearer forged-token"))
               .andExpect(status().isUnauthorized());

        verify(shoppingCartService, never()).getByUserId(anyInt());
    }

    // ---------- Create ----------

    @Test
    void addProduct_shouldReturn201WithUpdatedCart() throws Exception
    {
        // ARRANGE
        when(shoppingCartService.addProduct(USER_ID, 5)).thenReturn(cartWith(5, 1));

        // ACT + ASSERT
        mockMvc.perform(post("/cart/products/5").with(asUser()))
               .andExpect(status().isCreated())
               .andExpect(jsonPath("$.items['5'].quantity").value(1))
               .andExpect(jsonPath("$.total").value(59.99));

        verify(shoppingCartService).addProduct(USER_ID, 5);
    }

    @Test
    void addProduct_whenProductIsMissing_shouldReturn404() throws Exception
    {
        // ARRANGE
        when(shoppingCartService.addProduct(USER_ID, 99)).thenThrow(new ProductNotFoundException(99));

        // ACT + ASSERT
        mockMvc.perform(post("/cart/products/99").with(asUser()))
               .andExpect(status().isNotFound())
               .andExpect(jsonPath("$.message").value("Product not found with id: 99"));
    }

    @Test
    void addProduct_withoutSigningIn_shouldReturn401() throws Exception
    {
        mockMvc.perform(post("/cart/products/5"))
               .andExpect(status().isUnauthorized());

        verify(shoppingCartService, never()).addProduct(anyInt(), anyInt());
    }

    // ---------- Update ----------

    @Test
    void updateQuantity_shouldUseTheQuantityFromTheBody() throws Exception
    {
        // ARRANGE
        when(shoppingCartService.updateQuantity(USER_ID, 5, 3)).thenReturn(cartWith(5, 3));

        // ACT + ASSERT
        mockMvc.perform(put("/cart/products/5").with(asUser())
                       .contentType(MediaType.APPLICATION_JSON)
                       .content("{\"quantity\": 3}"))
               .andExpect(status().isOk())
               .andExpect(jsonPath("$.items['5'].quantity").value(3))
               .andExpect(jsonPath("$.total").value(179.97));

        verify(shoppingCartService).updateQuantity(USER_ID, 5, 3);
    }

    @Test
    void updateQuantity_whenQuantityIsBelowOne_shouldReturn400() throws Exception
    {
        // ARRANGE
        when(shoppingCartService.updateQuantity(USER_ID, 5, 0)).thenThrow(new InvalidQuantityException(0));

        // ACT + ASSERT
        mockMvc.perform(put("/cart/products/5").with(asUser())
                       .contentType(MediaType.APPLICATION_JSON)
                       .content("{\"quantity\": 0}"))
               .andExpect(status().isBadRequest())
               .andExpect(jsonPath("$.message").value("Invalid quantity amount: 0"));
    }

    @Test
    void updateQuantity_whenProductIsNotInTheCart_shouldReturn404() throws Exception
    {
        // ARRANGE
        when(shoppingCartService.updateQuantity(USER_ID, 8, 2)).thenThrow(new CartItemNotFoundException(8));

        // ACT + ASSERT
        mockMvc.perform(put("/cart/products/8").with(asUser())
                       .contentType(MediaType.APPLICATION_JSON)
                       .content("{\"quantity\": 2}"))
               .andExpect(status().isNotFound());
    }

    // ---------- Delete ----------

    @Test
    void clearCart_shouldReturnAnEmptyCart() throws Exception
    {
        // ARRANGE
        when(shoppingCartService.clearCart(USER_ID)).thenReturn(new ShoppingCart());

        // ACT + ASSERT
        mockMvc.perform(delete("/cart").with(asUser()))
               .andExpect(status().isOk())
               .andExpect(jsonPath("$.items").isEmpty())
               .andExpect(jsonPath("$.total").value(0));

        verify(shoppingCartService).clearCart(USER_ID);
    }

    @Test
    void clearCart_withoutSigningIn_shouldReturn401() throws Exception
    {
        mockMvc.perform(delete("/cart"))
               .andExpect(status().isUnauthorized());

        verify(shoppingCartService, never()).clearCart(anyInt());
    }
}
