package org.yearup.exceptions;

/**
 * Thrown when no product has the requested ID. Results in a 404 response.
 */
public class ProductNotFoundException extends RuntimeException
{
    /**
     * Creates the exception for a missing product.
     *
     * @param id ID that matched no product
     */
    public ProductNotFoundException(int id)
    {
        super("Product not found with id: " + id);
    }
}
