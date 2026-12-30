package org.yearup.service;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.yearup.exceptions.EmptyCartException;
import org.yearup.models.*;
import org.yearup.repository.OrderLineItemRepository;
import org.yearup.repository.OrderRepository;
import org.yearup.repository.ProductRepository;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class OrderServiceTest
{
    @Mock
    private OrderRepository orderRepository;

    @Mock
    private OrderLineItemRepository orderLineItemRepository;

    @Mock
    private ShoppingCartService shoppingCartService;

    @Mock
    private ProfileService profileService;

    @InjectMocks
    private OrderService orderService;

    @Mock
    private ProductRepository productRepository;

    @Test
    void checkout_shouldCreateOrderAndClearCart()
    {
        // ARRANGE
        Product product = new Product();
        product.setProductId(1);
        product.setPrice(new BigDecimal("59.99"));

        ShoppingCartItem item = new ShoppingCartItem();
        item.setProduct(product);
        item.setQuantity(2);

        ShoppingCart cart = new ShoppingCart();
        cart.add(item);

        Profile profile = new Profile();
        profile.setUserId(1);
        profile.setCity("Seattle");
        profile.setAddress("123 Main Street");
        profile.setState("WA");
        profile.setZip("98101");

        Order savedOrder = new Order();
        savedOrder.setOrderId(100);

        when(shoppingCartService.getByUserId(1)).thenReturn(cart);
        when(profileService.getByUserId(1)).thenReturn(profile);
        when(orderRepository.save(any(Order.class))).thenReturn(savedOrder);

        // ACT
        Order result = orderService.checkout(1);

        // ASSERT
        assertEquals(100, result.getOrderId());

        verify(orderRepository).save(any(Order.class));
        verify(orderLineItemRepository).save(argThat(line ->
                line.getOrderId() == 100 &&
                        line.getProductId() == 1 &&
                        line.getQuantity() == 2 &&
                        line.getSalesPrice().compareTo(new BigDecimal("59.99")) == 0
        ));

        verify(shoppingCartService).clearCart(1);
    }

    @Test
    void checkout_withEmptyCart_shouldThrowException()
    {
        // ARRANGE
        ShoppingCart cart = new ShoppingCart();

        when(shoppingCartService.getByUserId(1)).thenReturn(cart);

        // ACT & ASSERT
        assertThrows(EmptyCartException.class, () -> orderService.checkout(1));

        verify(orderRepository, never()).save(any());
        verify(orderLineItemRepository, never()).save(any());
        verify(shoppingCartService, never()).clearCart(anyInt());
    }

    @Test
    void checkout_whenLineItemSaveFails_shouldNotClearCart()
    {
        // ARRANGE
        Product product = new Product();
        product.setProductId(1);
        product.setPrice(new BigDecimal("59.99"));

        ShoppingCartItem item = new ShoppingCartItem();
        item.setProduct(product);
        item.setQuantity(2);

        ShoppingCart cart = new ShoppingCart();
        cart.add(item);

        Profile profile = new Profile();
        profile.setUserId(1);

        Order savedOrder = new Order();
        savedOrder.setOrderId(100);

        when(shoppingCartService.getByUserId(1)).thenReturn(cart);
        when(profileService.getByUserId(1)).thenReturn(profile);
        when(orderRepository.save(any(Order.class))).thenReturn(savedOrder);

        when(orderLineItemRepository.save(any())).thenThrow(new RuntimeException("Database failure"));

        // ACT & ASSERT
        assertThrows(RuntimeException.class, () -> orderService.checkout(1));

        verify(shoppingCartService, never()).clearCart(anyInt());
    }
}