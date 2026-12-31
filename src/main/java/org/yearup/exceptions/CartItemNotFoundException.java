package org.yearup.exceptions;

/**
 * Thrown when a product that should be in the user's cart is not there. Results in a
 * 404 response.
 */
public class CartItemNotFoundException extends RuntimeException
{
    /**
     * Creates the exception for a missing cart product.
     *
     * @param id ID of the product missing from the cart
     */
    public CartItemNotFoundException(int id)
    {
        super("Product with ID: " + id + " not found in cart");
    }
}
