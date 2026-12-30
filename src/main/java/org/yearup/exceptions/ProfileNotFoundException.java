package org.yearup.exceptions;

/**
 * Thrown when a user has no profile. Results in a 404 response.
 */
public class ProfileNotFoundException extends RuntimeException
{
    /**
     * Creates the exception for a missing profile.
     *
     * @param id user ID that has no profile
     */
    public ProfileNotFoundException(int id)
    {
        super("Profile not found with id: " + id);
    }
}
