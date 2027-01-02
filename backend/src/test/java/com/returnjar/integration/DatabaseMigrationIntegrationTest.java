package com.returnjar.integration;

import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;
import com.returnjar.repository.EmailImportRepository;
import com.returnjar.repository.ReturnEventRepository;
import com.returnjar.repository.ReturnRepository;
import org.testcontainers.postgresql.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.math.BigDecimal;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@Testcontainers
class DatabaseMigrationIntegrationTest {
    @Container
    static final PostgreSQLContainer postgres =
            new PostgreSQLContainer("postgres:16-alpine").withInitScript("db/test-init.sql");

    private static JdbcTemplate jdbc;

    @org.junit.jupiter.api.BeforeAll
    static void migrateDatabase() {
        Flyway.configure()
                .dataSource(postgres.getJdbcUrl(), postgres.getUsername(), postgres.getPassword())
                .locations("classpath:db/migration")
                .load()
                .migrate();
        jdbc = new JdbcTemplate(new org.springframework.jdbc.datasource.DriverManagerDataSource(
                postgres.getJdbcUrl(), postgres.getUsername(), postgres.getPassword()));
    }

    @BeforeEach
    void cleanDatabase() {
        jdbc.execute("TRUNCATE TABLE return_events, returns, orders, email_imports, app_users CASCADE");
    }

    @Test
    void appliesAllMigrationsAndCreatesTheFiveCoreTables() {
        Integer tableCount = jdbc.queryForObject("""
                SELECT count(*) FROM information_schema.tables
                WHERE table_schema = 'public'
                  AND table_name IN ('app_users', 'orders', 'returns', 'return_events', 'email_imports', 'workspaces', 'workspace_members', 'workspace_invites')
                """, Integer.class);

        assertThat(tableCount).isEqualTo(8);
        assertThat(jdbc.queryForObject(
                "SELECT count(*) FROM flyway_schema_history WHERE success = true", Integer.class))
                .isEqualTo(8);
    }

    @Test
    void supportsSellerCaseFieldsAndKeepsExistingReturnsPersonalByDefault() {
        UUID userId = createUser("seller@example.com");
        UUID orderId = createOrder(userId, "Etsy", "ETSY-1001");
        UUID personalReturn = createReturn(orderId, "Ceramic mug", "2027-01-10", "TO_RETURN", "24.00");

        assertThat(jdbc.queryForObject(
                "SELECT workflow_type FROM returns WHERE id = ?", String.class, personalReturn))
                .isEqualTo("PERSONAL");

        UUID sellerCase = jdbc.queryForObject("""
                INSERT INTO returns (order_id, item_name, workflow_type, issue_type,
                    requested_resolution, response_due_at, customer_name, customer_email,
                    customer_message)
                VALUES (?, ?, 'SELLER', 'DAMAGED', 'REPLACEMENT',
                    now() + interval '2 days', 'Taylor Customer',
                    'taylor@example.com', 'The item arrived damaged.')
                RETURNING id
                """, UUID.class, orderId, "Damaged ceramic mug");

        assertThat(jdbc.queryForMap("""
                SELECT workflow_type, issue_type, requested_resolution, customer_email
                FROM returns WHERE id = ?
                """, sellerCase))
                .containsEntry("workflow_type", "SELLER")
                .containsEntry("issue_type", "DAMAGED")
                .containsEntry("requested_resolution", "REPLACEMENT")
                .containsEntry("customer_email", "taylor@example.com");

        assertThatThrownBy(() -> jdbc.update(
                "UPDATE returns SET issue_type = 'UNSUPPORTED' WHERE id = ?", sellerCase))
                .isInstanceOf(DataIntegrityViolationException.class);
        assertThatThrownBy(() -> jdbc.update(
                "UPDATE returns SET customer_email = 'Taylor@Example.com' WHERE id = ?", sellerCase))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void supportsARealOrderWithMultipleItemsAndARefundTimeline() {
        UUID userId = createUser("shopper@example.com");
        UUID orderId = createOrder(userId, "Amazon", "AMZ-1001");
        UUID jacketId = createReturn(orderId, "Winter jacket", "2026-12-29", "TO_RETURN", "129.00");
        UUID shoesId = createReturn(orderId, "Running shoes", "2027-01-05", "TO_RETURN", "89.00");

        jdbc.update("""
                INSERT INTO return_events (return_id, event_type, details)
                VALUES (?, 'RETURN_STARTED', '{"source":"shopper"}'::jsonb)
                """, jacketId);
        jdbc.update("""
                UPDATE returns
                SET status = 'RETURNED', updated_at = now()
                WHERE id = ?
                """, jacketId);
        jdbc.update("""
                INSERT INTO return_events (return_id, event_type, details)
                VALUES (?, 'ITEM_HANDED_OFF', '{"carrier":"UPS","tracking":"1Z-TEST"}'::jsonb)
                """, jacketId);
        jdbc.update("""
                UPDATE returns
                SET status = 'REFUND_RECEIVED',
                    refund_amount = 129.00,
                    refund_received_at = now(),
                    updated_at = now()
                WHERE id = ?
                """, jacketId);
        jdbc.update("""
                INSERT INTO return_events (return_id, event_type, details)
                VALUES (?, 'REFUND_RECEIVED', '{"amount":129.00}'::jsonb)
                """, jacketId);

        assertThat(jdbc.queryForObject(
                "SELECT count(*) FROM returns WHERE order_id = ?", Integer.class, orderId))
                .isEqualTo(2);
        assertThat(jdbc.queryForObject(
                "SELECT status FROM returns WHERE id = ?", String.class, jacketId))
                .isEqualTo("REFUND_RECEIVED");
        assertThat(jdbc.queryForObject(
                "SELECT refund_amount FROM returns WHERE id = ?", BigDecimal.class, jacketId))
                .isEqualByComparingTo("129.00");
        assertThat(jdbc.queryForObject(
                "SELECT count(*) FROM return_events WHERE return_id = ?", Integer.class, jacketId))
                .isEqualTo(3);
        assertThat(jdbc.queryForObject(
                "SELECT status FROM returns WHERE id = ?", String.class, shoesId))
                .isEqualTo("TO_RETURN");
    }

    @Test
    void accountScopedJoinOnlyReturnsTheAuthenticatedShoppersOrders() {
        UUID firstUser = createUser("first@example.com");
        UUID secondUser = createUser("second@example.com");
        UUID firstOrder = createOrder(firstUser, "Target", "T-100");
        UUID secondOrder = createOrder(secondUser, "Target", "T-200");
        createReturn(firstOrder, "Coffee maker", "2026-12-30", "TO_RETURN", "49.99");
        createReturn(secondOrder, "Blender", "2026-12-30", "TO_RETURN", "59.99");

        Integer visibleReturns = jdbc.queryForObject("""
                SELECT count(*)
                FROM returns r
                JOIN orders o ON o.id = r.order_id
                WHERE o.user_id = ?
                """, Integer.class, firstUser);

        assertThat(visibleReturns).isEqualTo(1);
    }

    @Test
    void rejectsDuplicateOrderReferencesForTheSameShopperAndRetailer() {
        UUID userId = createUser("orders@example.com");
        createOrder(userId, "Amazon", "ORDER-42");

        assertThatThrownBy(() -> createOrder(userId, "amazon", "ORDER-42"))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void deduplicatesTheSameProviderEmailForOneShopper() {
        UUID userId = createUser("imports@example.com");
        insertEmailImport(userId, "gmail", "message-123");

        assertThatThrownBy(() -> insertEmailImport(userId, "gmail", "message-123"))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void rejectsNegativeItemValuesAndRefundAmounts() {
        UUID userId = createUser("money@example.com");
        UUID orderId = createOrder(userId, "Best Buy", "BB-300");

        assertThatThrownBy(() -> createReturn(orderId, "Monitor", "2026-12-31",
                "TO_RETURN", "-1.00"))
                .isInstanceOf(DataIntegrityViolationException.class);

        UUID returnId = createReturn(orderId, "Keyboard", "2026-12-31",
                "TO_RETURN", "25.00");
        assertThatThrownBy(() -> jdbc.update(
                "UPDATE returns SET refund_amount = -0.01 WHERE id = ?", returnId))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void allowsNewStatusesWithoutChangingTheDatabaseSchema() {
        UUID userId = createUser("status@example.com");
        UUID orderId = createOrder(userId, "Walmart", "W-10");
        UUID returnId = createReturn(orderId, "Lamp", "2027-01-02", "TO_RETURN", "15.00");

        jdbc.update("UPDATE returns SET status = 'WAITING_FOR_CARRIER_SCAN' WHERE id = ?", returnId);

        assertThat(jdbc.queryForObject(
                "SELECT status FROM returns WHERE id = ?", String.class, returnId))
                .isEqualTo("WAITING_FOR_CARRIER_SCAN");
    }

    @Test
    void repositoriesEnforceOwnershipForReturnsEventsAndEmailImports() {
        UUID alice = createUser("alice-scope@example.com");
        UUID bob = createUser("bob-scope@example.com");
        UUID aliceOrder = createOrder(alice, "Amazon", "ALICE-1");
        UUID bobOrder = createOrder(bob, "Amazon", "BOB-1");
        UUID aliceReturn = createReturn(aliceOrder, "Headphones", "2026-12-30",
                "TO_RETURN", "79.00");
        UUID bobReturn = createReturn(bobOrder, "Tablet", "2026-12-30",
                "TO_RETURN", "199.00");
        jdbc.update("""
                INSERT INTO return_events (return_id, event_type)
                VALUES (?, 'RETURN_STARTED'), (?, 'RETURN_STARTED')
                """, aliceReturn, bobReturn);
        insertEmailImport(alice, "gmail", "alice-message");
        insertEmailImport(bob, "gmail", "bob-message");

        ReturnRepository returns = new ReturnRepository(jdbc);
        ReturnEventRepository events = new ReturnEventRepository(jdbc);
        EmailImportRepository imports = new EmailImportRepository(jdbc);

        assertThat(returns.findAllForWorkspace(workspaceFor(alice)))
                .extracting(row -> row.get("id"))
                .containsExactly(aliceReturn)
                .doesNotContain(bobReturn);
        assertThat(returns.updateStatus(bobReturn, workspaceFor(alice), "REFUND_RECEIVED")).isZero();
        assertThat(returns.delete(bobReturn, workspaceFor(alice))).isZero();
        assertThat(events.findForReturn(bobReturn, workspaceFor(alice))).isEmpty();
        assertThat(events.findForReturn(aliceReturn, workspaceFor(alice))).hasSize(1);
        assertThat(imports.findAllForWorkspace(workspaceFor(alice)))
                .extracting(row -> row.get("provider_message_id"))
                .containsExactly("alice-message")
                .doesNotContain("bob-message");
        assertThat(returns.updateStatus(aliceReturn, workspaceFor(alice), "returned")).isEqualTo(1);
        assertThat(jdbc.queryForObject(
                "SELECT status FROM returns WHERE id = ?", String.class, aliceReturn))
                .isEqualTo("RETURNED");
        assertThat(events.findForReturn(aliceReturn, workspaceFor(alice))).hasSize(2);

        assertThat(returns.updateStatus(aliceReturn, workspaceFor(alice), "REFUND_RECEIVED")).isEqualTo(1);
        assertThat(jdbc.queryForObject(
                "SELECT refund_received_at FROM returns WHERE id = ?",
                java.time.OffsetDateTime.class, aliceReturn)).isNotNull();
        assertThat(events.findForReturn(aliceReturn, workspaceFor(alice))).hasSize(3);
    }

    
    @Test
    void createsPersonalWorkspaceForNewUsersAndAssignsLegacyRecords() {
        UUID userId = createUser("workspace-trigger@example.com");
        UUID workspaceId = jdbc.queryForObject("""
                SELECT id FROM workspaces WHERE owner_id = ? AND type = 'PERSONAL'
                """, UUID.class, userId);
        assertThat(jdbc.queryForObject("""
                SELECT role FROM workspace_members WHERE workspace_id = ? AND user_id = ?
                """, String.class, workspaceId, userId)).isEqualTo("OWNER");

        UUID orderId = createOrder(userId, "Amazon", "WORKSPACE-100");
        UUID returnId = createReturn(orderId, "Desk lamp", "2027-01-10", "TO_RETURN", "35.00");
        insertEmailImport(userId, "gmail", "workspace-message");

        assertThat(jdbc.queryForObject("SELECT workspace_id FROM orders WHERE id = ?",
                UUID.class, orderId)).isEqualTo(workspaceId);
        assertThat(jdbc.queryForObject("SELECT workspace_id FROM returns WHERE id = ?",
                UUID.class, returnId)).isEqualTo(workspaceId);
        assertThat(jdbc.queryForObject("""
                SELECT workspace_id FROM email_imports WHERE provider_message_id = ?
                """, UUID.class, "workspace-message")).isEqualTo(workspaceId);
    }

    private UUID workspaceFor(UUID userId) {
        return jdbc.queryForObject(\"SELECT id FROM workspaces WHERE owner_id = ? AND type = 'PERSONAL'\", UUID.class, userId);
    }

    private UUID createUser(String email) {
        return jdbc.queryForObject("""
                INSERT INTO app_users (email, password_hash)
                VALUES (?, 'test-only-hash')
                RETURNING id
                """, UUID.class, email);
    }

    private UUID createOrder(UUID userId, String retailer, String orderNumber) {
        return jdbc.queryForObject("""
                INSERT INTO orders (user_id, retailer, order_number, ordered_at)
                VALUES (?, ?, ?, CURRENT_DATE)
                RETURNING id
                """, UUID.class, userId, retailer, orderNumber);
    }

    private UUID createReturn(UUID orderId, String itemName, String deadline,
                              String status, String value) {
        return jdbc.queryForObject("""
                INSERT INTO returns (order_id, item_name, return_deadline, status, item_value)
                VALUES (?, ?, ?::date, ?, ?)
                RETURNING id
                """, UUID.class, orderId, itemName, deadline, status, new BigDecimal(value));
    }

    private void insertEmailImport(UUID userId, String source, String messageId) {
        jdbc.update("""
                INSERT INTO email_imports (user_id, source, provider_message_id)
                VALUES (?, ?, ?)
                """, userId, source, messageId);
    }
}
