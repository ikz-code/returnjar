package com.returnjar.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Repository
public class ReturnEventRepository {
    private final JdbcTemplate jdbc;

    public ReturnEventRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public List<Map<String, Object>> findForReturn(UUID returnId, UUID workspaceId) {
        return jdbc.queryForList("""
                SELECT e.id, e.event_type, e.event_at, e.details::text AS details
                FROM return_events e
                JOIN returns r ON r.id = e.return_id
                JOIN orders o ON o.id = r.order_id
                WHERE r.id = ?
                  AND r.workspace_id = ?
                ORDER BY e.event_at
                """, returnId, workspaceId);
    }
}
