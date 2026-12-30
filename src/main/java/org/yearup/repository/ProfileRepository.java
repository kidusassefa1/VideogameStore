package org.yearup.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.yearup.models.Profile;

/**
 * Provides the standard CRUD operations for the {@code profiles} table. A profile's
 * ID is its owner's user ID.
 */
@Repository
public interface ProfileRepository extends JpaRepository<Profile, Integer>
{
}
