package com.returnjar.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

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

    public int updateStatus(UUID returnId, UUID userId, String status) {
        return jdbc.update("""
                UPDATE returns r
                SET status = ?, updated_at = now()
                FROM orders o
                WHERE r.order_id = o.id
                  AND o.user_id = ?
                  AND r.id = ?
                """, status, userId, returnId);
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
