package com.returnjar.auth;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Locale;
import java.util.Map;

@Service
public class PasswordResetService {
    private static final long TOKEN_LIFETIME_MINUTES = 30;
    private final JdbcTemplate jdbc;
    private final PasswordEncoder passwordEncoder;
    private final ObjectProvider<JavaMailSender> mailSenders;
    private final String fromAddress;
    private final String appUrl;
    private final SecureRandom secureRandom = new SecureRandom();

    public PasswordResetService(JdbcTemplate jdbc, PasswordEncoder passwordEncoder,
            ObjectProvider<JavaMailSender> mailSenders,
            @Value("${MAIL_FROM:no-reply@returnjar.com}") String fromAddress,
            @Value("${returnjar.app-url:https://returnjar.com/app/}") String appUrl) {
        this.jdbc = jdbc;
        this.passwordEncoder = passwordEncoder;
        this.mailSenders = mailSenders;
        this.fromAddress = fromAddress;
        this.appUrl = appUrl;
    }

    public Map<String, String> requestReset(String email) {
        JavaMailSender mailSender = mailSenders.getIfAvailable();
        if (mailSender == null) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Password reset email is temporarily unavailable. Please try again later.");
        }

        String normalizedEmail = normalizeEmail(email);
        var accounts = jdbc.query("SELECT id FROM app_users WHERE email = ?",
                (rs, row) -> rs.getObject("id", java.util.UUID.class), normalizedEmail);
        if (!accounts.isEmpty()) {
            String token = newToken();
            String tokenHash = sha256(token);
            jdbc.update("UPDATE password_reset_tokens SET used_at = now() WHERE user_id = ? AND used_at IS NULL",
                    accounts.get(0));
            jdbc.update("""
                    INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
                    VALUES (?, ?, now() + (? * interval '1 minute'))
                    """, accounts.get(0), tokenHash, TOKEN_LIFETIME_MINUTES);
            try {
                SimpleMailMessage message = new SimpleMailMessage();
                message.setFrom(fromAddress);
                message.setTo(normalizedEmail);
                message.setSubject("Reset your ReturnJar password");
                message.setText("We received a request to reset your ReturnJar password.\n\n"
                        + "Use this secure link within 30 minutes:\n"
                        + appUrl + (appUrl.contains("?") ? "&" : "?") + "resetToken=" + token
                        + "\n\nIf you did not request this, you can ignore this email.");
                mailSender.send(message);
            } catch (MailException exception) {
                jdbc.update("UPDATE password_reset_tokens SET used_at = now() WHERE token_hash = ?", tokenHash);
                throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                        "We couldn't deliver the reset email. Please try again later.");
            }
        }
        return Map.of("message", "If an account exists for that email, a password reset link will be sent. Check your inbox and spam folder.");
    }

    @Transactional
    public void confirmReset(String token, String newPassword) {
        if (token == null || token.isBlank() || token.length() > 200) throw invalidToken();
        validatePassword(newPassword);
        String tokenHash = sha256(token);
        var userIds = jdbc.query("""
                SELECT user_id FROM password_reset_tokens
                WHERE token_hash = ? AND used_at IS NULL AND expires_at > now()
                """, (rs, row) -> rs.getObject("user_id", java.util.UUID.class), tokenHash);
        if (userIds.isEmpty()) throw invalidToken();
        jdbc.update("UPDATE app_users SET password_hash = ? WHERE id = ?",
                passwordEncoder.encode(newPassword), userIds.get(0));
        jdbc.update("UPDATE password_reset_tokens SET used_at = now() WHERE user_id = ? AND used_at IS NULL",
                userIds.get(0));
    }

    private String normalizeEmail(String email) {
        if (email == null || email.isBlank() || email.length() > 320 || !email.contains("@"))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A valid email is required");
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private void validatePassword(String password) {
        if (password == null || password.length() < 12
                || password.getBytes(StandardCharsets.UTF_8).length > 72)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Password must contain between 12 and 72 characters");
    }

    private String newToken() {
        byte[] bytes = new byte[32];
        secureRandom.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String sha256(String value) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256")
                    .digest(value.getBytes(StandardCharsets.UTF_8)));
        } catch (java.security.NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 is unavailable", exception);
        }
    }

    private ResponseStatusException invalidToken() {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "This reset link is invalid or expired. Request a new one.");
    }
}
