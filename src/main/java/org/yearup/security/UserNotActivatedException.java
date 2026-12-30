package org.yearup.security;

import org.springframework.security.core.AuthenticationException;

/**
 * Thrown during sign-in when the account is not activated.
 */
public class UserNotActivatedException extends AuthenticationException {

    private static final long serialVersionUID = -1126699074574529145L;

    /**
     * Creates the exception.
     *
     * @param message description of the rejected account
     */
    public UserNotActivatedException(String message) {
        super(message);
    }
}
