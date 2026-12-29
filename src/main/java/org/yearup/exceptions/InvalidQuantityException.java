package org.yearup.exceptions;

public class InvalidQuantityException extends RuntimeException
{
    public InvalidQuantityException(int quantity)
    {
        super("Invalid quantity amount: " + quantity);
    }
}
