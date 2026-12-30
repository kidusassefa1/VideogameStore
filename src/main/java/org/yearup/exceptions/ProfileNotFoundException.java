package org.yearup.exceptions;

public class ProfileNotFoundException extends RuntimeException
{
    public ProfileNotFoundException(int id)
    {
        super("Profile not found with id: " + id);
    }
}
