package org.yearup.security.jwt;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.InitializingBean;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.stereotype.Component;

import java.security.Key;
import java.util.Arrays;
import java.util.Collection;
import java.util.Date;
import java.util.stream.Collectors;

/**
 * Creates, validates and reads HS512-signed JWTs. Each token stores the username as
 * its subject and the user's roles in the {@code auth} claim.
 */
@Component
public class TokenProvider implements InitializingBean
{

    private final Logger logger = LoggerFactory.getLogger(TokenProvider.class);

    private static final String AUTHORITIES_KEY = "auth";

    private final String secret;
    private final long tokenTimeout;

    private Key key;


    /**
     * Creates the provider from application properties.
     *
     * @param secret Base64-encoded signing secret from {@code jwt.secret}
     * @param tokenTimeoutSeconds token lifetime in seconds from
     *     {@code jwt.token-timeout-seconds}
     */
    public TokenProvider(
            @Value("${jwt.secret}") String secret,
            @Value("${jwt.token-timeout-seconds}") long tokenTimeoutSeconds)
    {
        this.secret = secret;
        this.tokenTimeout = tokenTimeoutSeconds * 1000;
    }

    /**
     * Decodes the secret into the HMAC signing key once Spring has set the properties.
     */
    @Override
    public void afterPropertiesSet()
    {
        byte[] keyBytes = Decoders.BASE64.decode(secret);
        this.key = Keys.hmacShaKeyFor(keyBytes);
    }

    /**
     * Creates a signed token for an authenticated user. The token expires after the
     * configured timeout.
     *
     * @param authentication the authenticated user and roles
     * @param rememberMe not used; every token has the same lifetime
     * @return the compact JWT string
     */
    public String createToken(Authentication authentication, boolean rememberMe)
    {
        String authorities = authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.joining(","));

        long now = (new Date()).getTime();
        Date expirationDate = new Date(now + this.tokenTimeout);

        return Jwts.builder()
                .setSubject(authentication.getName())
                .claim(AUTHORITIES_KEY, authorities)
                .signWith(key, SignatureAlgorithm.HS512)
                .setExpiration(expirationDate)
                .compact();
    }

    /**
     * Builds an authentication from a token without loading the user from the
     * database. Call {@link #validateToken(String)} first.
     *
     * @param token a valid JWT
     * @return an authentication whose principal has the token's username and roles
     */
    public Authentication getAuthentication(String token)
    {
        Claims claims = Jwts.parserBuilder()
                .setSigningKey(key)
                .build()
                .parseClaimsJws(token)
                .getBody();

        Collection<? extends GrantedAuthority> authorities =
                Arrays.stream(claims.get(AUTHORITIES_KEY).toString().split(","))
                        .map(SimpleGrantedAuthority::new)
                        .collect(Collectors.toList());

        User principal = new User(claims.getSubject(), "", authorities);

        return new UsernamePasswordAuthenticationToken(principal, token, authorities);
    }

    /**
     * Checks a token's signature, format and expiry.
     *
     * @param authToken the JWT to check
     * @return {@code true} if the token is valid, {@code false} otherwise
     */
    public boolean validateToken(String authToken)
    {
        try
        {
            Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(authToken);
            return true;
        }
        catch (Exception e)
        {
            logger.info("Token Invalid.");
            logger.trace("Token Invalid trace: {}.", e.toString());
        }
        return false;
    }
}
