package org.yearup.exceptions;

/**
 * Thrown when a cart quantity is less than one.
 */
public class InvalidQuantityException extends RuntimeException
{
    /**
     * Creates the exception for a rejected quantity.
     *
     * @param quantity the rejected quantity
     */
    public InvalidQuantityException(int quantity)
    {
        super("Invalid quantity amount: " + quantity);
    }
}
