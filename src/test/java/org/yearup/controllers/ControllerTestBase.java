package org.yearup.controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Import;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.yearup.security.JwtAccessDeniedHandler;
import org.yearup.security.JwtAuthenticationEntryPoint;
import org.yearup.security.WebSecurityConfig;
import org.yearup.security.jwt.TokenProvider;
import org.yearup.service.UserService;

import java.util.List;

import static org.mockito.Mockito.when;

/**
 * Shared setup for controller slice tests. The real security configuration is loaded,
 * so requests pass through {@code JWTFilter} and {@code @PreAuthorize} exactly as they do
 * in the running app. Only {@link TokenProvider} is mocked, which lets a test sign a
 * request in by sending a fake bearer token.
 */
abstract class ControllerTestBase
{
    protected static final int USER_ID = 7;
    protected static final int ADMIN_ID = 1;

    @TestConfiguration
    @Import({WebSecurityConfig.class, JwtAuthenticationEntryPoint.class, JwtAccessDeniedHandler.class})
    static class SecurityTestConfig
    {
    }

    @Autowired
    protected MockMvc mockMvc;

    @MockitoBean
    protected TokenProvider tokenProvider;

    @MockitoBean
    protected UserService userService;

    /** Signs the request in as a regular customer with ID {@value #USER_ID}. */
    protected RequestPostProcessor asUser()
    {
        return signedInAs("player", USER_ID, "ROLE_USER");
    }

    /** Signs the request in as an administrator with ID {@value #ADMIN_ID}. */
    protected RequestPostProcessor asAdmin()
    {
        return signedInAs("admin", ADMIN_ID, "ROLE_ADMIN");
    }

    private RequestPostProcessor signedInAs(String username, int userId, String role)
    {
        String token = username + "-token";
        List<SimpleGrantedAuthority> authorities = List.of(new SimpleGrantedAuthority(role));

        when(tokenProvider.validateToken(token)).thenReturn(true);
        when(tokenProvider.getAuthentication(token)).thenReturn(
                new UsernamePasswordAuthenticationToken(new User(username, "", authorities), token, authorities));
        when(userService.getByUserName(username))
                .thenReturn(new org.yearup.models.User(userId, username, "hashed", role));

        return request -> {
            request.addHeader("Authorization", "Bearer " + token);
            return request;
        };
    }
}
