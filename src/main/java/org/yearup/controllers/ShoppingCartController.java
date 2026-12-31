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

/**
 * Exposes cart operations for the signed-in user. Each request identifies the cart
 * owner from the authenticated principal.
 */
@RestController
@RequestMapping("/cart")
@CrossOrigin
@PreAuthorize("isAuthenticated()")
public class ShoppingCartController
{
    private final ShoppingCartService shoppingCartService;
    private final UserService userService;

    /**
     * Creates the controller with the services it uses.
     *
     * @param shoppingCartService reads and changes carts
     * @param userService resolves the signed-in username to a user ID
     */
    public ShoppingCartController(ShoppingCartService shoppingCartService, UserService userService) {
        this.shoppingCartService = shoppingCartService;
        this.userService = userService;
    }

    // Helper method to retrieve current user
    private int getCurrentUserId(Principal principal) {
        return userService.getByUserName(principal.getName()).getId();
    }

    /**
     * Returns the signed-in user's cart for {@code GET /cart}.
     *
     * @param principal identity supplied by Spring Security
     * @return the cart, which is empty if the user has added nothing
     */
    @GetMapping
    public ShoppingCart getCart(Principal principal)
    {
        return shoppingCartService.getByUserId(getCurrentUserId(principal));
    }

    /**
     * Adds one unit of a product for {@code POST /cart/products/{productId}}. If the
     * product is already in the cart, its quantity goes up by one.
     *
     * @param principal identity supplied by Spring Security
     * @param productId ID from the URL of the product to add
     * @return a 201 response containing the updated cart
     * @throws org.yearup.exceptions.ProductNotFoundException if the product does not
     *     exist
     */
    @PostMapping("/products/{productId}")
    public ResponseEntity<ShoppingCart> addProduct(Principal principal, @PathVariable int productId)
    {
        int userId = getCurrentUserId(principal);

        ShoppingCart cart = shoppingCartService.addProduct(userId, productId);

        return ResponseEntity.status(HttpStatus.CREATED).body(cart);
    }

    /**
     * Sets the quantity of a product already in the cart for
     * {@code PUT /cart/products/{productId}}. Only the {@code quantity} field of the
     * request body is used.
     *
     * @param principal identity supplied by Spring Security
     * @param productId ID from the URL of the product to change
     * @param item request body containing the new quantity
     * @return the updated cart
     * @throws org.yearup.exceptions.CartItemNotFoundException if the product is not in
     *     the cart
     * @throws org.yearup.exceptions.InvalidQuantityException if the quantity is less
     *     than one
     */
    @PutMapping("/products/{productId}")
    public ShoppingCart updateQuantity(Principal principal, @PathVariable int productId, @RequestBody ShoppingCartItem item)
    {
        int userId = getCurrentUserId(principal);

        return shoppingCartService.updateQuantity(userId, productId, item.getQuantity());
    }

    /**
     * Removes every product from the signed-in user's cart for {@code DELETE /cart}.
     *
     * @param principal identity supplied by Spring Security
     * @return the cart, which is now empty
     */
    @DeleteMapping
    public ShoppingCart clearCart(Principal principal)
    {
        return shoppingCartService.clearCart(getCurrentUserId(principal));
    }
}
