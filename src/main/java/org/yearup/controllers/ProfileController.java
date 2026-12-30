package org.yearup.controllers;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.yearup.models.Profile;
import org.yearup.service.ProfileService;
import org.yearup.service.UserService;

import java.security.Principal;

@RestController
@RequestMapping("/profile")
@CrossOrigin
@PreAuthorize("isAuthenticated()")
public class ProfileController {
    private final ProfileService profileService;
    private final UserService userService;

    public ProfileController(ProfileService profileService, UserService userService) {
        this.profileService = profileService;
        this.userService = userService;
    }

    private int getCurrentUserId(Principal principal)
    {
        return userService.getByUserName(principal.getName()).getId();
    }

    @GetMapping
    public Profile getProfile(Principal principal)
    {
        return profileService.getByUserId(getCurrentUserId(principal));
    }

    @PutMapping
    public Profile updateProfile(Principal principal, @RequestBody Profile profile)
    {
        return profileService.update(getCurrentUserId(principal), profile);
    }
}
