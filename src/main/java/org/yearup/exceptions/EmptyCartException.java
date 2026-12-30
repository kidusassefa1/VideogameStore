package org.yearup.exceptions;

/**
 * Thrown when a user checks out with an empty cart. Results in a 409 response.
 */
public class EmptyCartException extends RuntimeException
{
    /**
     * Creates the exception with the message {@code "Shopping cart is empty"}.
     */
    public EmptyCartException() {
        super("Shopping cart is empty");
    }
}
