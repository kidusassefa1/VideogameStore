package org.yearup.controllers;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.yearup.models.ShoppingCart;
import org.yearup.models.ShoppingCartItem;
import org.yearup.models.User;
import org.yearup.service.ShoppingCartService;
import org.yearup.service.UserService;

import java.security.Principal;

// convert this class to a REST controller
// only logged in users should have access to these actions
@RestController
@RequestMapping("/cart")
@CrossOrigin
@PreAuthorize("isAuthenticated()")
public class ShoppingCartController
{
    private final ShoppingCartService shoppingCartService;
    private final UserService userService;

    public ShoppingCartController(ShoppingCartService shoppingCartService, UserService userService) {
        this.shoppingCartService = shoppingCartService;
        this.userService = userService;
    }

    private int getCurrentUserId(Principal principal) {
        return userService.getByUserName(principal.getName()).getId();
    }

    @GetMapping
    public ShoppingCart getCart(Principal principal)
    {
        return shoppingCartService.getByUserId(getCurrentUserId(principal));
    }

    @PostMapping("/products/{productId}")
    public ResponseEntity<ShoppingCart> addProduct(Principal principal, @PathVariable int productId)
    {
        int userId = getCurrentUserId(principal);

        ShoppingCart cart = shoppingCartService.addProduct(userId, productId);

        return ResponseEntity.status(HttpStatus.CREATED).body(cart);
    }

    @PutMapping("/products/{productId}")
    public ShoppingCart updateQuantity(Principal principal, @PathVariable int productId, @RequestBody ShoppingCartItem item)
    {
        int userId = getCurrentUserId(principal);

        return shoppingCartService.updateQuantity(userId, productId, item.getQuantity());
    }

    @DeleteMapping
    public ShoppingCart clearCart(Principal principal)
    {
        return shoppingCartService.clearCart(getCurrentUserId(principal));
    }
}
