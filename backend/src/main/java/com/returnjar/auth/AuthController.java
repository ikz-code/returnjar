package com.returnjar.auth;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService authService;
    private final PasswordResetService passwordResetService;

    public AuthController(AuthService authService, PasswordResetService passwordResetService) {
        this.authService = authService;
        this.passwordResetService = passwordResetService;
    }

    @PostMapping("/register")
    public Map<String, Object> register(@Valid @RequestBody Credentials credentials) {
        return authService.register(credentials.email(), credentials.password());
    }

    @PostMapping("/login")
    public Map<String, Object> login(@Valid @RequestBody Credentials credentials) {
        return authService.login(credentials.email(), credentials.password());
    }

    @PostMapping("/password-reset")
    public Map<String, String> requestPasswordReset(@Valid @RequestBody ResetRequest request) {
        return passwordResetService.requestReset(request.email());
    }

    @PostMapping("/password-reset/confirm")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void confirmPasswordReset(@Valid @RequestBody ResetConfirmation request) {
        passwordResetService.confirmReset(request.token(), request.password());
    }

    public record Credentials(
            @NotBlank @Email @Size(max = 320) String email,
            @NotBlank String password) {}

    public record ResetRequest(@NotBlank @Email @Size(max = 320) String email) {}

    public record ResetConfirmation(
            @NotBlank @Size(max = 200) String token,
            @NotBlank String password) {}
}
