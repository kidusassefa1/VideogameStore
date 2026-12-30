package org.yearup.controllers;

import org.junit.jupiter.api.Test;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.yearup.models.User;
import org.yearup.service.ProfileService;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(AuthenticationController.class)
@Import(ControllerTestBase.SecurityTestConfig.class)
class AuthenticationControllerTest extends ControllerTestBase
{
    private static final String REGISTER_JSON = """
            {"username": "newbie", "password": "secret", "confirmPassword": "secret", "role": "USER"}
            """;

    @MockitoBean
    private AuthenticationManager authenticationManager;

    @MockitoBean
    private ProfileService profileService;

    // ---------- Login ----------

    @Test
    void login_withValidCredentials_shouldReturnTokenInBodyAndHeader() throws Exception
    {
        // ARRANGE
        Authentication authentication = new UsernamePasswordAuthenticationToken(
                "player", null, List.of(new SimpleGrantedAuthority("ROLE_USER")));
        when(authenticationManager.authenticate(any())).thenReturn(authentication);
        when(tokenProvider.createToken(authentication, false)).thenReturn("signed-jwt");
        when(userService.getByUserName("player")).thenReturn(new User(USER_ID, "player", "hashed", "ROLE_USER"));

        // ACT + ASSERT
        mockMvc.perform(post("/login")
                       .contentType(MediaType.APPLICATION_JSON)
                       .content("{\"username\": \"player\", \"password\": \"secret\"}"))
               .andExpect(status().isOk())
               .andExpect(header().string("Authorization", "Bearer signed-jwt"))
               .andExpect(jsonPath("$.token").value("signed-jwt"))
               .andExpect(jsonPath("$.user.id").value(USER_ID))
               .andExpect(jsonPath("$.user.username").value("player"))
               .andExpect(jsonPath("$.user.authorities[0].name").value("ROLE_USER"))
               .andExpect(jsonPath("$.user.password").doesNotExist());

        verify(authenticationManager).authenticate(argThat(token ->
                "player".equals(token.getPrincipal()) && "secret".equals(token.getCredentials())));
    }

    @Test
    void login_withWrongPassword_shouldReturn401_andNotIssueAToken() throws Exception
    {
        // ARRANGE
        when(authenticationManager.authenticate(any())).thenThrow(new BadCredentialsException("Bad credentials"));

        // ACT + ASSERT
        mockMvc.perform(post("/login")
                       .contentType(MediaType.APPLICATION_JSON)
                       .content("{\"username\": \"player\", \"password\": \"wrong\"}"))
               .andExpect(status().isUnauthorized());

        verify(tokenProvider, never()).createToken(any(), eq(false));
    }

    // ---------- Register ----------

    @Test
    void register_withNewUsername_shouldCreateUserAndEmptyProfile() throws Exception
    {
        // ARRANGE
        when(userService.exists("newbie")).thenReturn(false);
        when(userService.create(any(User.class))).thenReturn(new User(42, "newbie", "hashed", "USER"));

        // ACT + ASSERT
        mockMvc.perform(post("/register")
                       .contentType(MediaType.APPLICATION_JSON)
                       .content(REGISTER_JSON))
               .andExpect(status().isCreated())
               .andExpect(jsonPath("$.id").value(42))
               .andExpect(jsonPath("$.username").value("newbie"))
               .andExpect(jsonPath("$.password").doesNotExist());

        verify(userService).create(argThat(u -> "newbie".equals(u.getUsername())
                && "secret".equals(u.getPassword())
                && "ROLE_USER".equals(u.getRole())));
        verify(profileService).create(argThat(p -> p.getUserId() == 42));
    }

    @Test
    void register_withTakenUsername_shouldReturn400_andCreateNothing() throws Exception
    {
        // ARRANGE
        when(userService.exists("newbie")).thenReturn(true);

        // ACT + ASSERT
        mockMvc.perform(post("/register")
                       .contentType(MediaType.APPLICATION_JSON)
                       .content(REGISTER_JSON))
               .andExpect(status().isBadRequest());

        verify(userService, never()).create(any());
        verify(profileService, never()).create(any());
    }

    @Test
    void register_withMissingFields_shouldFailValidationWith400() throws Exception
    {
        mockMvc.perform(post("/register")
                       .contentType(MediaType.APPLICATION_JSON)
                       .content("{\"username\": \"newbie\"}"))
               .andExpect(status().isBadRequest());

        verify(userService, never()).exists(anyString());
        verify(userService, never()).create(any());
    }
}
