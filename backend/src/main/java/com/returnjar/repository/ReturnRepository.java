package com.returnjar.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Repository
public class ReturnRepository {
    private final JdbcTemplate jdbc;

    public ReturnRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public List<Map<String, Object>> findAllForUser(UUID userId) {
        return jdbc.queryForList("""
                SELECT r.id, r.order_id, r.item_name, r.return_deadline, r.status,
                       r.item_value, r.refund_amount, r.refund_received_at
                FROM returns r
                JOIN orders o ON o.id = r.order_id
                WHERE o.user_id = ?
                ORDER BY r.return_deadline NULLS LAST, r.created_at DESC
                """, userId);
    }

    @Transactional
    public int updateStatus(UUID returnId, UUID userId, String status) {
        String normalizedStatus = status.trim().toUpperCase(java.util.Locale.ROOT);
        int updated = jdbc.update("""
                UPDATE returns r
                SET status = ?,
                    refund_received_at = CASE
                        WHEN ? = 'REFUND_RECEIVED' THEN COALESCE(r.refund_received_at, now())
                        ELSE r.refund_received_at
                    END,
                    updated_at = now()
                FROM orders o
                WHERE r.order_id = o.id
                  AND o.user_id = ?
                  AND r.id = ?
                """, normalizedStatus, normalizedStatus, userId, returnId);
        if (updated == 1) {
            jdbc.update("""
                    INSERT INTO return_events (return_id, event_type, details)
                    VALUES (?, 'STATUS_CHANGED', jsonb_build_object('status', ?))
                    """, returnId, normalizedStatus);
        }
        return updated;
    }

    public int delete(UUID returnId, UUID userId) {
        return jdbc.update("""
                DELETE FROM returns r
                USING orders o
                WHERE r.order_id = o.id
                  AND o.user_id = ?
                  AND r.id = ?
                """, userId, returnId);
    }
}
