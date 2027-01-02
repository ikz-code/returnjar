package com.returnjar.service;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.UUID;

@Service
public class WorkspaceContextService {
    private final JdbcTemplate jdbc;

    public WorkspaceContextService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public WorkspaceContext resolve(UUID userId, String requestedWorkspaceId) {
        if (requestedWorkspaceId == null || requestedWorkspaceId.isBlank()) {
            return jdbc.queryForObject("""
                    SELECT w.id, w.type, wm.role
                    FROM workspaces w
                    JOIN workspace_members wm ON wm.workspace_id = w.id
                    WHERE w.owner_id = ? AND w.type = 'PERSONAL' AND wm.user_id = ?
                    """, (rs, row) -> new WorkspaceContext(
                    rs.getObject("id", UUID.class), rs.getString("type"), rs.getString("role")),
                    userId, userId);
        }

        final UUID workspaceId;
        try {
            workspaceId = UUID.fromString(requestedWorkspaceId.trim());
        } catch (IllegalArgumentException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid workspace ID");
        }

        return jdbc.query("""
                SELECT w.id, w.type, wm.role
                FROM workspaces w
                JOIN workspace_members wm ON wm.workspace_id = w.id
                WHERE w.id = ? AND wm.user_id = ?
                """, rs -> {
            if (!rs.next()) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                        "You are not a member of this workspace");
            }
            return new WorkspaceContext(rs.getObject("id", UUID.class),
                    rs.getString("type"), rs.getString("role"));
        }, workspaceId, userId);
    }

    public record WorkspaceContext(UUID id, String type, String role) {
        public boolean canWrite() {
            return !"VIEWER".equals(role);
        }

        public boolean canDelete() {
            return "OWNER".equals(role) || "ADMIN".equals(role);
        }
    }
}
