package org.yearup.exceptions;

/**
 * Thrown when no category has the requested ID. Results in a 404 response.
 */
public class CategoryNotFoundException extends RuntimeException
{
    /**
     * Creates the exception for a missing category.
     *
     * @param id ID that matched no category
     */
    public CategoryNotFoundException(int id)
    {
        super("Category not found with id: " + id);
    }
}
