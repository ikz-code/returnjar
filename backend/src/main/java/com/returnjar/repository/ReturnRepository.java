package com.returnjar.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Repository
public class ReturnRepository {
    private final JdbcTemplate jdbc;

    public ReturnRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public List<Map<String, Object>> findAllForWorkspace(UUID workspaceId) {
        return jdbc.queryForList("""
                SELECT r.id, o.retailer, r.item_name AS "itemName",
                       o.order_number AS "orderReference", r.return_deadline AS "returnDeadline",
                       CASE WHEN r.status = 'REFUND_RECEIVED' THEN 'COMPLETED' ELSE r.status END AS status,
                       r.quantity, COALESCE(r.refund_amount, r.item_value) AS "refundAmount",
                       r.workflow_type AS "workflowType", r.issue_type AS "issueType",
                       r.requested_resolution AS "requestedResolution",
                       r.response_due_at AS "responseDueAt", r.customer_name AS "customerName",
                       r.customer_email AS "customerEmail", r.customer_message AS "customerMessage",
                       'USD' AS currency, r.updated_at AS "updatedAt"
                FROM returns r
                JOIN orders o ON o.id = r.order_id
                WHERE r.workspace_id = ?
                ORDER BY CASE WHEN r.workflow_type = 'SELLER' THEN r.response_due_at END NULLS LAST,
                         r.return_deadline NULLS LAST, r.created_at DESC
                """, workspaceId);
    }

    @Transactional
    public Map<String, Object> create(UUID userId, UUID workspaceId, String retailer, String itemName,
            String orderNumber, LocalDate orderedAt, LocalDate deadline, String reason,
            Integer quantity, java.math.BigDecimal refundAmount, String workflowType,
            String issueType, String requestedResolution, java.time.OffsetDateTime responseDueAt,
            String customerName, String customerEmail, String customerMessage) {
        String normalizedRetailer = retailer.trim();
        String normalizedItem = itemName.trim();
        String lockKey = workspaceId + "|" + normalizedRetailer.toLowerCase(java.util.Locale.ROOT)
                + "|" + (orderNumber == null ? "" : orderNumber.trim()) + "|"
                + normalizedItem.toLowerCase(java.util.Locale.ROOT);
        jdbc.queryForObject("SELECT pg_advisory_xact_lock(hashtextextended(?, 0))", Object.class, lockKey);

        UUID orderId;
        if (orderNumber == null || orderNumber.isBlank()) {
            List<UUID> matchingOrders = jdbc.query("""
                    SELECT id FROM orders
                    WHERE workspace_id = ? AND lower(retailer) = lower(?) AND order_number IS NULL
                    ORDER BY created_at DESC LIMIT 1
                    """, (rs, row) -> rs.getObject(1, UUID.class), workspaceId, normalizedRetailer);
            orderId = matchingOrders.isEmpty() ? null : matchingOrders.get(0);
            if (orderId == null) {
                orderId = jdbc.queryForObject("""
                        INSERT INTO orders (workspace_id, user_id, retailer, ordered_at)
                        VALUES (?, ?, ?, ?) RETURNING id
                        """, (rs, row) -> rs.getObject(1, UUID.class), workspaceId, userId, normalizedRetailer, orderedAt);
            }
        } else {
            orderId = jdbc.queryForObject("""
                    INSERT INTO orders (workspace_id, user_id, retailer, order_number, ordered_at)
                    VALUES (?, ?, ?, ?, ?)
                    ON CONFLICT (workspace_id, lower(retailer), order_number)
                    WHERE order_number IS NOT NULL
                    DO UPDATE SET retailer = EXCLUDED.retailer
                    RETURNING id
                    """, (rs, row) -> rs.getObject(1, UUID.class),
                    workspaceId, userId, normalizedRetailer, orderNumber.trim(), orderedAt);
        }

        List<Map<String, Object>> existing = jdbc.queryForList("""
                SELECT r.id, o.retailer, r.item_name AS "itemName",
                       o.order_number AS "orderReference", r.return_deadline AS "returnDeadline",
                       r.status, r.quantity, COALESCE(r.refund_amount, r.item_value) AS "refundAmount",
                       r.workflow_type AS "workflowType", r.issue_type AS "issueType",
                       r.requested_resolution AS "requestedResolution",
                       r.response_due_at AS "responseDueAt", r.customer_name AS "customerName",
                       r.customer_email AS "customerEmail", r.customer_message AS "customerMessage",
                       'USD' AS currency, r.updated_at AS "updatedAt"
                FROM returns r JOIN orders o ON o.id = r.order_id
                WHERE r.order_id = ? AND lower(r.item_name) = lower(?) AND r.workflow_type = ?
                LIMIT 1
                """, orderId, normalizedItem, workflowType);
        if (!existing.isEmpty()) return existing.get(0);

        UUID returnId = jdbc.queryForObject("""
                INSERT INTO returns (order_id, item_name, return_deadline, item_value,
                                     refund_amount, notes, quantity, workflow_type, issue_type,
                                     requested_resolution, response_due_at, customer_name,
                                     customer_email, customer_message)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                RETURNING id
                """, (rs, row) -> rs.getObject(1, UUID.class), orderId, normalizedItem,
                deadline, refundAmount, refundAmount, reason, quantity == null ? 1 : quantity,
                workflowType, issueType, requestedResolution, responseDueAt, customerName,
                customerEmail == null ? null : customerEmail.trim().toLowerCase(java.util.Locale.ROOT),
                customerMessage);
        jdbc.update("""
                INSERT INTO return_events (return_id, event_type, details)
                VALUES (?, 'RETURN_CREATED', jsonb_build_object(
                    'source', 'MANUAL', 'workflowType', ?))
                """, returnId, workflowType);
        return jdbc.queryForMap("""
                SELECT r.id, o.retailer, r.item_name AS "itemName",
                       o.order_number AS "orderReference", r.return_deadline AS "returnDeadline",
                       r.status, r.quantity, COALESCE(r.refund_amount, r.item_value) AS "refundAmount",
                       r.workflow_type AS "workflowType", r.issue_type AS "issueType",
                       r.requested_resolution AS "requestedResolution",
                       r.response_due_at AS "responseDueAt", r.customer_name AS "customerName",
                       r.customer_email AS "customerEmail", r.customer_message AS "customerMessage",
                       'USD' AS currency, r.updated_at AS "updatedAt"
                FROM returns r JOIN orders o ON o.id = r.order_id WHERE r.id = ?
                """, returnId);
    }

    @Transactional
    public int updateStatus(UUID returnId, UUID workspaceId, String status) {
        String normalizedStatus = status.trim().toUpperCase(java.util.Locale.ROOT);
        if ("COMPLETED".equals(normalizedStatus)) normalizedStatus = "REFUND_RECEIVED";
        int updated = jdbc.update("""
                UPDATE returns r SET status = ?,
                    refund_received_at = CASE WHEN ? = 'REFUND_RECEIVED'
                        THEN COALESCE(r.refund_received_at, now()) ELSE r.refund_received_at END,
                    updated_at = now()
                FROM orders o WHERE r.order_id = o.id AND r.workspace_id = ? AND r.id = ?
                """, normalizedStatus, normalizedStatus, workspaceId, returnId);
        if (updated == 1) jdbc.update("""
                INSERT INTO return_events (return_id, event_type, details)
                VALUES (?, 'STATUS_CHANGED', jsonb_build_object('status', ?))
                """, returnId, normalizedStatus);
        return updated;
    }

    public int delete(UUID returnId, UUID workspaceId) {
        return jdbc.update("""
                DELETE FROM returns r USING orders o
                WHERE r.order_id = o.id AND r.workspace_id = ? AND r.id = ?
                """, workspaceId, returnId);
    }
}