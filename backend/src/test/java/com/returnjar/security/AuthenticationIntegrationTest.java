package com.returnjar.security;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.postgresql.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import java.time.Instant;
import java.util.UUID;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@Testcontainers
@SpringBootTest
@AutoConfigureMockMvc
class AuthenticationIntegrationTest {
    @Container
    static final PostgreSQLContainer postgres =
            new PostgreSQLContainer("postgres:16-alpine").withInitScript("db/test-init.sql");

    @DynamicPropertySource
    static void databaseProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", postgres::getJdbcUrl);
        registry.add("spring.datasource.username", postgres::getUsername);
        registry.add("spring.datasource.password", postgres::getPassword);
        registry.add("RETURNJAR_JWT_SECRET",
                () -> "cmV0dXJuamFyLXRlc3Qtc2VjcmV0LWtleS1tdXN0LWJlLWF0LWxlYXN0LTMyLWJ5dGVz");
    }

    @Autowired
    MockMvc mvc;

    @Autowired
    JdbcTemplate jdbc;

    @Autowired
    JwtEncoder jwtEncoder;

    @Test
    void protectsAccountEndpointAndAcceptsOnlyValidBearerTokens() throws Exception {
        mvc.perform(get("/api/account/me"))
                .andExpect(status().isUnauthorized());

        String token = register("alice@example.com");

        mvc.perform(get("/api/account/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("alice@example.com"))
                .andExpect(jsonPath("$.userId").isNotEmpty());

        mvc.perform(get("/api/account/me").header("Authorization", "Bearer " + token + "tampered"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void rejectsExpiredTokensAndProtectsAllAccountDataRoutes() throws Exception {
        mvc.perform(get("/api/returns"))
                .andExpect(status().isUnauthorized());
        mvc.perform(get("/api/email-imports"))
                .andExpect(status().isUnauthorized());
        mvc.perform(get("/api/returns/" + UUID.randomUUID() + "/events"))
                .andExpect(status().isUnauthorized());

        Instant now = Instant.now();
        String expiredToken = jwtEncoder.encode(JwtEncoderParameters.from(
                JwsHeader.with(MacAlgorithm.HS256).build(),
                JwtClaimsSet.builder()
                        .issuer("returnjar")
                        .subject(UUID.randomUUID().toString())
                        .claim("email", "expired@example.com")
                        .issuedAt(now.minusSeconds(3600))
                        .expiresAt(now.minusSeconds(300))
                        .build())).getTokenValue();

        mvc.perform(get("/api/account/me")
                        .header("Authorization", "Bearer " + expiredToken))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void storesHashedPasswordsAndRejectsDuplicateAccounts() throws Exception {
        register("bob@example.com");
        String storedHash = jdbc.queryForObject(
                "SELECT password_hash FROM app_users WHERE email = ?",
                String.class, "bob@example.com");
        org.assertj.core.api.Assertions.assertThat(storedHash)
                .startsWith("$2a$")
                .isNotEqualTo("a-strong-test-password");

        mvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"bob@example.com","password":"a-strong-test-password"}
                                """))
                .andExpect(status().isConflict());
    }

    @Test
    void rejectsWeakAndOverlongRegistrationPasswords() throws Exception {
        mvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"weak@example.com","password":"short"}
                                """))
                .andExpect(status().isBadRequest());

        mvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"long@example.com","password":"%s"}
                                """.formatted("a".repeat(73))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void loginIssuesAWorkingTokenAndRejectsWrongPasswords() throws Exception {
        register("carol@example.com");

        String response = mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"CAROL@example.com","password":"a-strong-test-password"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").isNotEmpty())
                .andReturn().getResponse().getContentAsString();

        String token = com.fasterxml.jackson.databind.json.JsonMapper.builder().build()
                .readTree(response).get("accessToken").asText();

        mvc.perform(get("/api/account/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("carol@example.com"));

        mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"carol@example.com","password":"incorrect-password"}
                                """))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void accountCannotReadOrChangeAnotherAccountsReturnsEventsOrImports() throws Exception {
        String aliceToken = register("alice-isolation@example.com");
        String bobToken = register("bob-isolation@example.com");
        java.util.UUID aliceId = userId("alice-isolation@example.com");
        java.util.UUID bobId = userId("bob-isolation@example.com");
        java.util.UUID aliceReturn = createReturn(aliceId, "Alice jacket", "ALICE-ORDER");
        java.util.UUID bobReturn = createReturn(bobId, "Bob tablet", "BOB-ORDER");
        jdbc.update("INSERT INTO return_events (return_id, event_type) VALUES (?, 'RETURN_STARTED')",
                aliceReturn);
        jdbc.update("INSERT INTO return_events (return_id, event_type) VALUES (?, 'RETURN_STARTED')",
                bobReturn);
        jdbc.update("INSERT INTO email_imports (user_id, source, provider_message_id) VALUES (?, 'gmail', 'alice-mail')",
                aliceId);
        jdbc.update("INSERT INTO email_imports (user_id, source, provider_message_id) VALUES (?, 'gmail', 'bob-mail')",
                bobId);

        mvc.perform(get("/api/returns?userId=" + bobId).header("Authorization", "Bearer " + aliceToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].item_name").value("Alice jacket"));

        mvc.perform(get("/api/returns").header("Authorization", "Bearer " + bobToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].item_name").value("Bob tablet"));

        mvc.perform(get("/api/returns/" + bobReturn + "/events")
                        .header("Authorization", "Bearer " + aliceToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));

        mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                        .patch("/api/returns/" + bobReturn + "/status")
                        .header("Authorization", "Bearer " + aliceToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status":"REFUND_RECEIVED"}
                                """))
                .andExpect(status().isNotFound());

        mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                        .delete("/api/returns/" + bobReturn)
                        .header("Authorization", "Bearer " + aliceToken))
                .andExpect(status().isNotFound());

        mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                        .patch("/api/returns/" + aliceReturn + "/status")
                        .header("Authorization", "Bearer " + aliceToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status":"RETURNED"}
                                """))
                .andExpect(status().isOk());

        mvc.perform(get("/api/returns/" + aliceReturn + "/events")
                        .header("Authorization", "Bearer " + aliceToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)));

        mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                        .patch("/api/returns/" + aliceReturn + "/status")
                        .header("Authorization", "Bearer " + aliceToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status":"UNRECOGNIZED"}
                                """))
                .andExpect(status().isBadRequest());

        mvc.perform(get("/api/email-imports").header("Authorization", "Bearer " + aliceToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].provider_message_id").value("alice-mail"));

        org.assertj.core.api.Assertions.assertThat(jdbc.queryForObject(
                "SELECT status FROM returns WHERE id = ?", String.class, bobReturn))
                .isEqualTo("TO_RETURN");
        org.assertj.core.api.Assertions.assertThat(jdbc.queryForObject(
                "SELECT count(*) FROM returns WHERE id = ?", Integer.class, bobReturn))
                .isEqualTo(1);
    }

    @Test
    void createsReturnsThroughTheAuthenticatedApiAndPreventsDuplicateItems() throws Exception {
        String token = register("create-return@example.com");
        String payload = """
                {"retailer":"Amazon","itemName":"Kindle Paperwhite","orderReference":"114-9876543-2109876",
                 "purchasedAt":"2026-12-01","returnDeadline":"2026-12-31","reason":"Wrong size",
                 "quantity":2,"refundAmount":149.99}
                """;
        String created = mvc.perform(post("/api/returns")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.itemName").value("Kindle Paperwhite"))
                .andExpect(jsonPath("$.quantity").value(2))
                .andExpect(jsonPath("$.refundAmount").value(149.99))
                .andReturn().getResponse().getContentAsString();
        String returnId = com.fasterxml.jackson.databind.json.JsonMapper.builder().build()
                .readTree(created).get("id").asText();

        mvc.perform(post("/api/returns")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(returnId));

        mvc.perform(get("/api/returns").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].itemName").value("Kindle Paperwhite"))
                .andExpect(jsonPath("$[0].orderReference").value("114-9876543-2109876"));
    }

    private java.util.UUID userId(String email) {
        return jdbc.queryForObject("SELECT id FROM app_users WHERE email = ?",
                java.util.UUID.class, email);
    }

    private java.util.UUID createReturn(java.util.UUID userId, String item, String orderNumber) {
        java.util.UUID orderId = jdbc.queryForObject("""
                INSERT INTO orders (user_id, retailer, order_number)
                VALUES (?, 'Test retailer', ?)
                RETURNING id
                """, java.util.UUID.class, userId, orderNumber);
        return jdbc.queryForObject("""
                INSERT INTO returns (order_id, item_name, return_deadline)
                VALUES (?, ?, CURRENT_DATE + 7)
                RETURNING id
                """, java.util.UUID.class, orderId, item);
    }

    private String register(String email) throws Exception {
        String response = mvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"%s","password":"a-strong-test-password"}
                                """.formatted(email)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tokenType").value("Bearer"))
                .andReturn().getResponse().getContentAsString();
        return com.fasterxml.jackson.databind.json.JsonMapper.builder().build()
                .readTree(response).get("accessToken").asText();
    }
}
