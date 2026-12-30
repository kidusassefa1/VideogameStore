package org.yearup.controllers;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.yearup.dto.OrderHistoryDto;
import org.yearup.models.Order;
import org.yearup.service.OrderService;
import org.yearup.service.UserService;

import java.security.Principal;
import java.util.List;

/**
 * Handles checkout and order history for the signed-in user. Both endpoints resolve
 * the account from the authenticated principal.
 */
@RestController
@RequestMapping("/orders")
@CrossOrigin
@PreAuthorize("isAuthenticated()")
public class OrdersController
{
    private final OrderService orderService;
    private final UserService userService;

    /**
     * Creates the controller with the services it uses.
     *
     * @param orderService places orders and builds order history
     * @param userService resolves the signed-in username to a user ID
     */
    public OrdersController(OrderService orderService,
                            UserService userService)
    {
        this.orderService = orderService;
        this.userService = userService;
    }

    /**
     * Returns the signed-in user’s orders for {@code GET /orders}.
     *
     * @param principal identity supplied by Spring Security
     * @return the user’s orders, newest first
     */
    @GetMapping
    public List<OrderHistoryDto> getOrderHistory(Principal principal)
    {
        int userId = userService
                .getByUserName(principal.getName())
                .getId();

        return orderService.getOrderHistory(userId);
    }

    /**
     * Places an order for {@code POST /orders} using the signed-in user’s cart and
     * profile. No request body is required.
     *
     * @param principal identity supplied by Spring Security
     * @return a 201 response containing the saved order
     * @throws org.yearup.exceptions.EmptyCartException if the cart has no items
     * @throws org.yearup.exceptions.ProfileNotFoundException if the user has no profile
     */
    @PostMapping
    public ResponseEntity<Order> checkout(Principal principal)
    {
        int userId = userService.getByUserName(principal.getName()).getId();

        Order order = orderService.checkout(userId);

        return ResponseEntity.status(HttpStatus.CREATED).body(order);
    }
}
