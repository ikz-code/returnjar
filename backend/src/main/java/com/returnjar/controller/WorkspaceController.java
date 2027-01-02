package com.returnjar.controller;

import com.returnjar.repository.WorkspaceRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/workspaces")
public class WorkspaceController {
    private final WorkspaceRepository workspaces;

    public WorkspaceController(WorkspaceRepository workspaces) {
        this.workspaces = workspaces;
    }

    @GetMapping
    public List<Map<String, Object>> list(@AuthenticationPrincipal Jwt jwt) {
        return workspaces.findAllForUser(userId(jwt));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> createBusiness(@Valid @RequestBody CreateBusinessWorkspaceRequest request,
                                               @AuthenticationPrincipal Jwt jwt) {
        String name = request.name().trim();
        if (name.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Business name is required");
        }
        return workspaces.createBusiness(userId(jwt), name, request.logoUrl(), request.brandColor());
    }

    private UUID userId(Jwt jwt) {
        return UUID.fromString(jwt.getSubject());
    }

    public record CreateBusinessWorkspaceRequest(
            @NotBlank @Size(max = 160) String name,
            @Size(max = 2048) String logoUrl,
            @Pattern(regexp = "^#[0-9A-Fa-f]{6}$") String brandColor) {}
}
