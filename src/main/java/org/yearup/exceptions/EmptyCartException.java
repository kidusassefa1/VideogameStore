package org.yearup.exceptions;

public class EmptyCartException extends RuntimeException
{
    public EmptyCartException() {
        super("Shopping cart is empty");
    }
}
