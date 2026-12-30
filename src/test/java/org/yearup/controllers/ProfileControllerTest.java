package org.yearup.controllers;

import org.junit.jupiter.api.Test;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.yearup.exceptions.ProfileNotFoundException;
import org.yearup.models.Profile;
import org.yearup.service.ProfileService;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ProfileController.class)
@Import(ControllerTestBase.SecurityTestConfig.class)
class ProfileControllerTest extends ControllerTestBase
{
    private static final String PROFILE_JSON = """
            {
              "firstName": "Ada",
              "lastName": "Lovelace",
              "phone": "555-0100",
              "email": "ada@example.com",
              "address": "1 Engine Way",
              "city": "Dallas",
              "state": "TX",
              "zip": "75001"
            }
            """;

    @MockitoBean
    private ProfileService profileService;

    private static Profile ada()
    {
        return new Profile(USER_ID, "Ada", "Lovelace", "555-0100", "ada@example.com", "1 Engine Way", "Dallas", "TX", "75001");
    }

    @Test
    void getProfile_shouldReturnTheSignedInUsersProfile() throws Exception
    {
        // ARRANGE
        when(profileService.getByUserId(USER_ID)).thenReturn(ada());

        // ACT + ASSERT
        mockMvc.perform(get("/profile").with(asUser()))
               .andExpect(status().isOk())
               .andExpect(jsonPath("$.userId").value(USER_ID))
               .andExpect(jsonPath("$.firstName").value("Ada"))
               .andExpect(jsonPath("$.email").value("ada@example.com"))
               .andExpect(jsonPath("$.zip").value("75001"));

        verify(profileService).getByUserId(USER_ID);
    }

    @Test
    void getProfile_whenUserHasNoProfile_shouldReturn404() throws Exception
    {
        // ARRANGE
        when(profileService.getByUserId(USER_ID)).thenThrow(new ProfileNotFoundException(USER_ID));

        // ACT + ASSERT
        mockMvc.perform(get("/profile").with(asUser()))
               .andExpect(status().isNotFound())
               .andExpect(jsonPath("$.message").value("Profile not found with id: " + USER_ID));
    }

    @Test
    void getProfile_withoutSigningIn_shouldReturn401() throws Exception
    {
        mockMvc.perform(get("/profile"))
               .andExpect(status().isUnauthorized());

        verify(profileService, never()).getByUserId(anyInt());
    }

    @Test
    void updateProfile_shouldUpdateTheSignedInUsersProfile() throws Exception
    {
        // ARRANGE
        when(profileService.update(eq(USER_ID), any(Profile.class))).thenReturn(ada());

        // ACT + ASSERT
        mockMvc.perform(put("/profile").with(asUser())
                       .contentType(MediaType.APPLICATION_JSON)
                       .content(PROFILE_JSON))
               .andExpect(status().isOk())
               .andExpect(jsonPath("$.firstName").value("Ada"))
               .andExpect(jsonPath("$.city").value("Dallas"));

        verify(profileService).update(eq(USER_ID), argThat(p -> "Ada".equals(p.getFirstName())
                && "1 Engine Way".equals(p.getAddress())
                && "75001".equals(p.getZip())));
    }

    @Test
    void updateProfile_shouldIgnoreAUserIdInTheBody() throws Exception
    {
        // ARRANGE: the body claims to be user 999, but the token belongs to USER_ID
        when(profileService.update(eq(USER_ID), any(Profile.class))).thenReturn(ada());

        // ACT + ASSERT
        mockMvc.perform(put("/profile").with(asUser())
                       .contentType(MediaType.APPLICATION_JSON)
                       .content("{\"userId\": 999, \"firstName\": \"Mallory\"}"))
               .andExpect(status().isOk());

        verify(profileService).update(eq(USER_ID), any(Profile.class));
        verify(profileService, never()).update(eq(999), any(Profile.class));
    }

    @Test
    void updateProfile_withoutSigningIn_shouldReturn401() throws Exception
    {
        mockMvc.perform(put("/profile")
                       .contentType(MediaType.APPLICATION_JSON)
                       .content(PROFILE_JSON))
               .andExpect(status().isUnauthorized());

        verify(profileService, never()).update(anyInt(), any());
    }
}
