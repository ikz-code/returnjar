package com.returnjar.auth;

import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import org.springframework.context.annotation.Profile;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.nio.charset.StandardCharsets;
import java.util.Map;

@Service
@Profile("legacy-auth")
public class AuthService {
    private static final long TOKEN_LIFETIME_SECONDS = 900;

    private final JdbcTemplate jdbc;
    private final PasswordEncoder passwordEncoder;
    private final JwtEncoder jwtEncoder;

    public AuthService(JdbcTemplate jdbc, PasswordEncoder passwordEncoder, JwtEncoder jwtEncoder) {
        this.jdbc = jdbc;
        this.passwordEncoder = passwordEncoder;
        this.jwtEncoder = jwtEncoder;
    }

    public Map<String, Object> register(String email, String password) {
        String normalizedEmail = normalizeEmail(email);
        validatePassword(password);
        try {
            jdbc.update("INSERT INTO app_users (email, password_hash) VALUES (?, ?)",
                    normalizedEmail, passwordEncoder.encode(password));
        } catch (org.springframework.dao.DuplicateKeyException exception) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists");
        }
        return tokenFor(normalizedEmail);
    }

    public Map<String, Object> login(String email, String password) {
        String normalizedEmail = normalizeEmail(email);
        if (password == null || password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }
        String[] account;
        try {
            account = jdbc.queryForObject(
                    "SELECT id::text, password_hash FROM app_users WHERE email = ?",
                    (rs, rowNum) -> new String[]{rs.getString("id"), rs.getString("password_hash")},
                    normalizedEmail);
        } catch (EmptyResultDataAccessException exception) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }
        if (account == null || !passwordEncoder.matches(password, account[1])) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }
        return tokenFor(account[0], normalizedEmail);
    }

    private Map<String, Object> tokenFor(String email) {
        String userId = jdbc.queryForObject("SELECT id::text FROM app_users WHERE email = ?",
                String.class, email);
        return tokenFor(userId, email);
    }

    private Map<String, Object> tokenFor(String userId, String email) {
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("returnjar")
                .subject(userId)
                .issuedAt(now)
                .expiresAt(now.plusSeconds(TOKEN_LIFETIME_SECONDS))
                .claim("email", email)
                .build();
        String token = jwtEncoder.encode(JwtEncoderParameters.from(
                JwsHeader.with(MacAlgorithm.HS256).build(), claims)).getTokenValue();
        return Map.of("accessToken", token, "tokenType", "Bearer",
                "expiresIn", TOKEN_LIFETIME_SECONDS, "userId", userId);
    }

    private String normalizeEmail(String email) {
        if (email == null || email.isBlank() || email.length() > 320 || !email.contains("@")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A valid email is required");
        }
        return email.trim().toLowerCase(java.util.Locale.ROOT);
    }

    private void validatePassword(String password) {
        if (password == null || password.length() < 12 || password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Password must contain between 12 and 72 characters");
        }
    }
}
