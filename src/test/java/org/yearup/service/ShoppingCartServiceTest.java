package org.yearup.service;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.yearup.exceptions.InvalidQuantityException;
import org.yearup.models.CartItem;
import org.yearup.models.ShoppingCart;
import org.yearup.repository.ShoppingCartRepository;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class ShoppingCartServiceTest
{
    @Mock
    private ShoppingCartRepository shoppingCartRepository;

    @Mock
    private ProductService productService;

    @InjectMocks
    private ShoppingCartService shoppingCartService;

    @Test
    void addProduct_whenProductDoesNotExist_shouldAddWithQuantityOne()
    {
        // ARRANGE
        when(shoppingCartRepository.findByUserIdAndProductId(1, 5)).thenReturn(null);

        // ACT
        shoppingCartService.addProduct(1, 5);

        // ASSERT
        verify(shoppingCartRepository).save(argThat(item -> item.getUserId() == 1 && item.getProductId() == 5 && item.getQuantity() == 1));
    }

    @Test
    void addProduct_whenProductExists_shouldIncrementQuantity()
    {
        // ARRANGE
        CartItem item = new CartItem();
        item.setUserId(1);
        item.setProductId(5);
        item.setQuantity(2);

        when(shoppingCartRepository.findByUserIdAndProductId(1, 5)).thenReturn(item);

        // ACT
        shoppingCartService.addProduct(1, 5);

        // ASSERT
        assertEquals(3, item.getQuantity());
        verify(shoppingCartRepository).save(item);
    }

    @Test
    void updateQuantity_shouldUpdateExistingQuantity()
    {
        // ARRANGE
        CartItem item = new CartItem();
        item.setUserId(1);
        item.setProductId(5);
        item.setQuantity(2);

        when(shoppingCartRepository.findByUserIdAndProductId(1, 5)).thenReturn(item);

        // ACT
        shoppingCartService.updateQuantity(1, 5, 10);

        // ASSERT
        assertEquals(10, item.getQuantity());
        verify(shoppingCartRepository).save(item);
    }

    @Test
    void updateQuantity_withInvalidQuantity_shouldThrowException()
    {
        // ARRANGE
        CartItem item = new CartItem();

        when(shoppingCartRepository.findByUserIdAndProductId(1, 5))
                .thenReturn(item);

        // ACT & ASSERT
        assertThrows(InvalidQuantityException.class, () -> shoppingCartService.updateQuantity(1, 5, -1));

        verify(shoppingCartRepository, never()).save(any());
    }

    @Test
    void clearCart_shouldDeleteAllItemsForUser()
    {
        // ARRANGE
        when(shoppingCartRepository.findByUserId(1)).thenReturn(List.of());

        // ACT
        ShoppingCart cart = shoppingCartService.clearCart(1);

        // ASSERT
        verify(shoppingCartRepository).deleteByUserId(1);
        assertTrue(cart.getItems().isEmpty());
    }
}

