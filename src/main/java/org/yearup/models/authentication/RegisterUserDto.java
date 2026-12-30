package org.yearup.models.authentication;

import jakarta.validation.constraints.NotEmpty;

/**
 * The request body for {@code POST /register}. Every field is required.
 */
public class RegisterUserDto {

    @NotEmpty
    private String username;
    @NotEmpty
    private String password;
    @NotEmpty
    private String confirmPassword;
    @NotEmpty(message = "Please select a role for this user.")
    private String role;

    /**
     * Returns the requested login name.
     *
     * @return the username
     */
    public String getUsername() {
        return username;
    }

    /**
     * Sets the requested login name.
     *
     * @param username the username
     */
    public void setUsername(String username) {
        this.username = username;
    }

    /**
     * Returns the plain-text password.
     *
     * @return the password
     */
    public String getPassword() {
        return password;
    }

    /**
     * Sets the plain-text password.
     *
     * @param password the password
     */
    public void setPassword(String password) {
        this.password = password;
    }

    /**
     * Returns the repeated password. Registration does not currently compare it with
     * the password.
     *
     * @return the confirmation password
     */
    public String getConfirmPassword() {
        return confirmPassword;
    }

    /**
     * Sets the repeated password.
     *
     * @param confirmPassword the confirmation password
     */
    public void setConfirmPassword(String confirmPassword) {
        this.confirmPassword = confirmPassword;
    }

    /**
     * Returns the requested role.
     *
     * @return a role such as {@code USER} or {@code ADMIN}
     */
    public String getRole() {
        return role;
    }

    /**
     * Sets the requested role.
     *
     * @param role a role such as {@code USER} or {@code ADMIN}
     */
    public void setRole(String role) {
        this.role = role;
    }
}
