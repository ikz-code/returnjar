package com.returnjar.controller;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/account")
public class AccountController {
    @GetMapping("/me")
    public Map<String, String> currentAccount(@AuthenticationPrincipal Jwt jwt) {
        return Map.of("userId", UUID.fromString(jwt.getSubject()).toString(),
                "email", jwt.getClaimAsString("email"));
    }
}
