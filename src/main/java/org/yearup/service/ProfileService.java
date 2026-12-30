package org.yearup.service;

import org.springframework.stereotype.Service;
import org.yearup.exceptions.ProfileNotFoundException;
import org.yearup.models.Profile;
import org.yearup.repository.ProfileRepository;

/**
 * Manages contact and shipping information for store accounts.
 */
@Service
public class ProfileService
{
    private final ProfileRepository profileRepository;

    /**
     * Creates the service with its repository.
     *
     * @param profileRepository reads and writes profiles
     */
    public ProfileService(ProfileRepository profileRepository)
    {
        this.profileRepository = profileRepository;
    }

    /**
     * Looks up the profile that belongs to a user.
     *
     * @param userId ID of the profile owner
     * @return the user's profile
     * @throws ProfileNotFoundException if the user has no profile
     */
    public Profile getByUserId(int userId) {
        return profileRepository.findById(userId)
                .orElseThrow(() -> new ProfileNotFoundException(userId));
    }

    /**
     * Saves a profile. The profile's user ID must already be set.
     *
     * @param profile the profile to save
     * @return the saved profile
     */
    public Profile create(Profile profile)
    {
        return profileRepository.save(profile);
    }

    /**
     * Copies the submitted contact and address fields onto the existing profile. The
     * user ID in the submitted profile is ignored.
     *
     * @param userId ID of the profile owner
     * @param profile replacement contact and shipping details
     * @return the saved profile with its original owner
     * @throws ProfileNotFoundException if the user has no profile
     */
    public Profile update(int userId, Profile profile)
    {
        Profile existing = getByUserId(userId);

        existing.setFirstName(profile.getFirstName());
        existing.setLastName(profile.getLastName());
        existing.setPhone(profile.getPhone());
        existing.setEmail(profile.getEmail());
        existing.setAddress(profile.getAddress());
        existing.setCity(profile.getCity());
        existing.setState(profile.getState());
        existing.setZip(profile.getZip());

        return profileRepository.save(existing);
    }
}
