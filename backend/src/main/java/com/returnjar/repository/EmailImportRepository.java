package com.returnjar.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Repository
public class EmailImportRepository {
    private final JdbcTemplate jdbc;

    public EmailImportRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public List<Map<String, Object>> findAllForWorkspace(UUID workspaceId) {
        return jdbc.queryForList("""
                SELECT id, source, provider_message_id, status, parsed_data::text AS parsed_data, received_at, created_at
                FROM email_imports
                WHERE workspace_id = ?
                ORDER BY created_at DESC
                """, workspaceId);
    }
}
