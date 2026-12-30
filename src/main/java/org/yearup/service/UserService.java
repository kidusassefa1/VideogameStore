package org.yearup.service;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.yearup.models.User;
import org.yearup.repository.UserRepository;

import java.util.List;

/**
 * Looks up store accounts and prepares new users for persistence.
 */
@Service
public class UserService
{
    private final UserRepository userRepository;

    /**
     * Creates the service with its repository.
     *
     * @param userRepository reads and writes accounts
     */
    public UserService(UserRepository userRepository)
    {
        this.userRepository = userRepository;
    }

    /**
     * Returns every account.
     *
     * @return all users, or an empty list
     */
    public List<User> getAll()
    {
        return userRepository.findAll();
    }

    /**
     * Looks up an account by its database ID.
     *
     * @param userId ID of the account
     * @return the matching user, or {@code null} if no account has this ID
     */
    public User getUserById(int userId)
    {
        return userRepository.findById(userId).orElse(null);
    }

    /**
     * Finds an account by its login name.
     *
     * @param username login name to look up
     * @return the matching user, or {@code null} if no account matches
     */
    public User getByUserName(String username)
    {
        return userRepository.findByUsername(username);
    }

    /**
     * Resolves a username to a database ID.
     *
     * @param username login name to look up
     * @return the user ID, or {@code -1} if no account matches
     */
    public int getIdByUsername(String username)
    {
        User user = userRepository.findByUsername(username);
        return user != null ? user.getId() : -1;
    }

    /**
     * Checks whether an account already uses a login name.
     *
     * @param username login name to check
     * @return {@code true} if the username is taken
     */
    public boolean exists(String username)
    {
        return userRepository.existsByUsername(username);
    }

    /**
     * Replaces the supplied user’s password with its BCrypt hash before saving the
     * account.
     *
     * @param user account containing the submitted password
     * @return the saved user
     */
    public User create(User user)
    {
        BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        return userRepository.save(user);
    }
}
