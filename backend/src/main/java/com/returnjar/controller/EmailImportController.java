package com.returnjar.controller;

import com.returnjar.repository.EmailImportRepository;
import com.returnjar.service.WorkspaceContextService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/email-imports")
public class EmailImportController {
    private final EmailImportRepository imports;
    private final WorkspaceContextService workspaceContext;

    public EmailImportController(EmailImportRepository imports, WorkspaceContextService workspaceContext) {
        this.imports = imports;
        this.workspaceContext = workspaceContext;
    }

    @GetMapping
    public List<Map<String, Object>> list(@AuthenticationPrincipal Jwt jwt,
                                          @RequestHeader(value = "X-Workspace-Id", required = false) String workspaceId) {
        var context = workspaceContext.resolve(UUID.fromString(jwt.getSubject()), workspaceId);
        return imports.findAllForWorkspace(context.id());
    }
}
