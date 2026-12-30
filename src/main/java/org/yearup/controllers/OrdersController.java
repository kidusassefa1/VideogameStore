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

@RestController
@RequestMapping("/orders")
@CrossOrigin
@PreAuthorize("isAuthenticated()")
public class OrdersController
{
    private final OrderService orderService;
    private final UserService userService;

    public OrdersController(OrderService orderService,
                            UserService userService)
    {
        this.orderService = orderService;
        this.userService = userService;
    }

    @GetMapping
    public List<OrderHistoryDto> getOrderHistory(Principal principal)
    {
        int userId = userService
                .getByUserName(principal.getName())
                .getId();

        return orderService.getOrderHistory(userId);
    }

    @PostMapping
    public ResponseEntity<Order> checkout(Principal principal)
    {
        int userId = userService.getByUserName(principal.getName()).getId();

        Order order = orderService.checkout(userId);

        return ResponseEntity.status(HttpStatus.CREATED).body(order);
    }
}
