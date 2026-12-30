package org.yearup.service;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.yearup.models.Profile;
import org.yearup.repository.ProfileRepository;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class ProfileServiceTest
{
    @Mock
    private ProfileRepository profileRepository;

    @InjectMocks
    private ProfileService profileService;

    @Test
    void update_shouldPreserveOriginalUserId()
    {
        // ARRANGE
        Profile existing = new Profile();
        existing.setUserId(1);
        existing.setFirstName("John");

        Profile updated = new Profile();
        updated.setUserId(3); // Attempt to change ownership
        updated.setFirstName("Kidus");

        when(profileRepository.findById(1))
                .thenReturn(Optional.of(existing));

        when(profileRepository.save(existing))
                .thenReturn(existing);

        // ACT
        Profile result = profileService.update(1, updated);

        // ASSERT
        assertEquals(1, result.getUserId());
        assertEquals("Kidus", result.getFirstName());

        verify(profileRepository).findById(1);
        verify(profileRepository, never()).findById(3);
        verify(profileRepository).save(existing);
    }
}