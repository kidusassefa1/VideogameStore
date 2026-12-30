package org.yearup.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.yearup.models.User;

/**
 * Provides access to the {@code users} table.
 */
@Repository
public interface UserRepository extends JpaRepository<User, Integer>
{
    /**
     * Finds an account by its login name.
     *
     * @param username login name to look up
     * @return the matching user, or {@code null} if none exists
     */
    User findByUsername(String username);

    /**
     * Checks whether an account already uses a login name.
     *
     * @param username login name to check
     * @return {@code true} if an account has this username
     */
    boolean existsByUsername(String username);
}
