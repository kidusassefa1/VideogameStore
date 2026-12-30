package org.yearup.controllers;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.yearup.models.Profile;
import org.yearup.service.ProfileService;
import org.yearup.service.UserService;

import java.security.Principal;

/**
 * Retrieves and updates the signed-in user’s profile using the account associated
 * with the request principal.
 */
@RestController
@RequestMapping("/profile")
@CrossOrigin
@PreAuthorize("isAuthenticated()")
public class ProfileController {
    private final ProfileService profileService;
    private final UserService userService;

    /**
     * Creates the controller with the services it uses.
     *
     * @param profileService reads and updates profiles
     * @param userService resolves the signed-in username to a user ID
     */
    public ProfileController(ProfileService profileService, UserService userService) {
        this.profileService = profileService;
        this.userService = userService;
    }

    private int getCurrentUserId(Principal principal)
    {
        return userService.getByUserName(principal.getName()).getId();
    }

    /**
     * Returns the signed-in user's profile for {@code GET /profile}.
     *
     * @param principal identity supplied by Spring Security
     * @return the user's profile
     * @throws org.yearup.exceptions.ProfileNotFoundException if the user has no profile
     */
    @GetMapping
    public Profile getProfile(Principal principal)
    {
        return profileService.getByUserId(getCurrentUserId(principal));
    }

    /**
     * Replaces the signed-in user's contact and shipping details for
     * {@code PUT /profile}. Any user ID in the request body is ignored.
     *
     * @param principal identity supplied by Spring Security
     * @param profile new contact and shipping details
     * @return the saved profile
     * @throws org.yearup.exceptions.ProfileNotFoundException if the user has no profile
     */
    @PutMapping
    public Profile updateProfile(Principal principal, @RequestBody Profile profile)
    {
        return profileService.update(getCurrentUserId(principal), profile);
    }
}
