package org.yearup.models.authentication;

import com.fasterxml.jackson.annotation.JsonProperty;
import org.yearup.models.User;

/**
 * The response body for a successful {@code POST /login}. Contains the JWT and the
 * signed-in user.
 */
public class LoginResponseDto {

    private String token;
    private User user;

    /**
     * Creates the response.
     *
     * @param token the signed JWT
     * @param user the signed-in user
     */
    public LoginResponseDto(String token, User user) {
        this.token = token;
        this.user = user;
    }

    /**
     * Returns the signed JWT. Serialized as {@code token}.
     *
     * @return the token
     */
    @JsonProperty("token")
    String getToken() {
        return token;
    }

    /**
     * Sets the signed JWT.
     *
     * @param token the token
     */
    void setToken(String token) {
        this.token = token;
    }

    /**
     * Returns the signed-in user. Serialized as {@code user}.
     *
     * @return the user
     */
    @JsonProperty("user")
    public User getUser() {
        return user;
    }

    /**
     * Sets the signed-in user.
     *
     * @param user the user
     */
    public void setUser(User user) {
        this.user = user;
    }
}
