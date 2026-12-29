package org.yearup.exceptions;

public class CartItemNotFoundException extends RuntimeException
{
    public CartItemNotFoundException(int id)
    {
        super("Cart not found with id: " + id);
    }
}
