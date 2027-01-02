package com.returnjar.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Repository
public class WorkspaceRepository {
    private final JdbcTemplate jdbc;

    public WorkspaceRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public List<Map<String, Object>> findAllForUser(UUID userId) {
        return jdbc.queryForList("""
                SELECT w.id, w.type, w.name, w.logo_url AS "logoUrl",
                       w.brand_color AS "brandColor", wm.role,
                       (w.type = 'PERSONAL') AS "isPersonal"
                FROM workspaces w
                JOIN workspace_members wm ON wm.workspace_id = w.id
                WHERE wm.user_id = ?
                ORDER BY CASE WHEN w.type = 'PERSONAL' THEN 0 ELSE 1 END, lower(w.name)
                """, userId);
    }

    @Transactional
    public Map<String, Object> createBusiness(UUID userId, String name, String logoUrl, String brandColor) {
        UUID workspaceId = jdbc.queryForObject("""
                INSERT INTO workspaces(type, name, owner_id, logo_url, brand_color)
                VALUES ('BUSINESS', ?, ?, ?, ?)
                RETURNING id
                """, UUID.class, name.trim(), userId, blankToNull(logoUrl), blankToNull(brandColor));
        jdbc.update("""
                INSERT INTO workspace_members(workspace_id, user_id, role)
                VALUES (?, ?, 'OWNER')
                """, workspaceId, userId);
        return jdbc.queryForMap("""
                SELECT w.id, w.type, w.name, w.logo_url AS "logoUrl",
                       w.brand_color AS "brandColor", wm.role,
                       false AS "isPersonal"
                FROM workspaces w
                JOIN workspace_members wm ON wm.workspace_id = w.id
                WHERE w.id = ? AND wm.user_id = ?
                """, workspaceId, userId);
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
