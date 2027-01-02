package com.returnjar.integration;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.postgresql.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@Testcontainers
@SpringBootTest
@AutoConfigureMockMvc
class WorkspaceIntegrationTest {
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

    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;

    @Test
    void registrationCreatesPersonalWorkspaceAndUserCanCreateBusinessWorkspace() throws Exception {
        String token = register("owner@shop.example");
        mvc.perform(get("/api/workspaces").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].type").value("PERSONAL"))
                .andExpect(jsonPath("$[0].name").value("Personal"))
                .andExpect(jsonPath("$[0].role").value("OWNER"));

        String business = mvc.perform(post("/api/workspaces")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Acme Store","brandColor":"#2563EB"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.type").value("BUSINESS"))
                .andExpect(jsonPath("$.name").value("Acme Store"))
                .andExpect(jsonPath("$.role").value("OWNER"))
                .andExpect(jsonPath("$.brandColor").value("#2563EB"))
                .andReturn().getResponse().getContentAsString();

        mvc.perform(get("/api/workspaces").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].type").value("PERSONAL"))
                .andExpect(jsonPath("$[1].type").value("BUSINESS"));

        org.assertj.core.api.Assertions.assertThat(jdbc.queryForObject(
                "SELECT count(*) FROM workspace_members wm JOIN workspaces w ON w.id = wm.workspace_id WHERE w.type = 'BUSINESS' AND w.name = 'Acme Store'",
                Integer.class)).isEqualTo(1);
    }

    @Test
    void businessWorkspaceListIsIsolatedBetweenUsersAndRequiresAuthentication() throws Exception {
        mvc.perform(get("/api/workspaces")).andExpect(status().isUnauthorized());
        String first = register("first-owner@shop.example");
        String second = register("second-owner@shop.example");

        mvc.perform(post("/api/workspaces")
                        .header("Authorization", "Bearer " + first)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"First Store\"}"))
                .andExpect(status().isCreated());

        mvc.perform(get("/api/workspaces").header("Authorization", "Bearer " + second))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].type").value("PERSONAL"));
    }

    @Test
    void rejectsInvalidBusinessWorkspaceInput() throws Exception {
        String token = register("validation@shop.example");
        mvc.perform(post("/api/workspaces")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"  \"}"))
                .andExpect(status().isBadRequest());
        mvc.perform(post("/api/workspaces")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Store\",\"brandColor\":\"blue\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void workspaceHeaderScopesReturnsAndEnforcesViewerPermissions() throws Exception {
        String ownerToken = register("workspace-owner@shop.example");
        String businessJson = mvc.perform(post("/api/workspaces")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Scoped Store\"}"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        java.util.UUID workspaceId = com.fasterxml.jackson.databind.json.JsonMapper.builder().build()
                .readTree(businessJson).get("id").asText().isBlank()
                ? null
                : java.util.UUID.fromString(com.fasterxml.jackson.databind.json.JsonMapper.builder().build()
                    .readTree(businessJson).get("id").asText());
        String createdReturn = mvc.perform(post("/api/returns")
                        .header("Authorization", "Bearer " + ownerToken)
                        .header("X-Workspace-Id", workspaceId.toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"retailer":"Etsy","itemName":"Handmade vase","orderReference":"SCOPED-100"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.workflowType").value("SELLER"))
                .andReturn().getResponse().getContentAsString();
        java.util.UUID returnId = java.util.UUID.fromString(
                com.fasterxml.jackson.databind.json.JsonMapper.builder().build()
                        .readTree(createdReturn).get("id").asText());

        mvc.perform(get("/api/returns")
                        .header("Authorization", "Bearer " + ownerToken)
                        .header("X-Workspace-Id", workspaceId.toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].itemName").value("Handmade vase"));
        mvc.perform(get("/api/returns").header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));

        String viewerToken = register("workspace-viewer@shop.example");
        java.util.UUID viewerId = userId("workspace-viewer@shop.example");
        jdbc.update("""
                INSERT INTO workspace_members(workspace_id, user_id, role)
                VALUES (?, ?, 'VIEWER')
                """, workspaceId, viewerId);
        mvc.perform(get("/api/returns")
                        .header("Authorization", "Bearer " + viewerToken)
                        .header("X-Workspace-Id", workspaceId.toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));
        mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                        .patch("/api/returns/" + returnId + "/status")
                        .header("Authorization", "Bearer " + viewerToken)
                        .header("X-Workspace-Id", workspaceId.toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"RETURNED\"}"))
                .andExpect(status().isForbidden());
        mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                        .delete("/api/returns/" + returnId)
                        .header("Authorization", "Bearer " + viewerToken)
                        .header("X-Workspace-Id", workspaceId.toString()))
                .andExpect(status().isForbidden());

        String outsiderToken = register("workspace-outsider@shop.example");
        mvc.perform(get("/api/returns")
                        .header("Authorization", "Bearer " + outsiderToken)
                        .header("X-Workspace-Id", workspaceId.toString()))
                .andExpect(status().isForbidden());
    }

    private java.util.UUID userId(String email) {
        return jdbc.queryForObject("SELECT id FROM app_users WHERE email = ?",
                java.util.UUID.class, email);
    }

    private String register(String email) throws Exception {
        String response = mvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"%s","password":"a-strong-test-password"}
                                """.formatted(email)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return com.fasterxml.jackson.databind.json.JsonMapper.builder().build()
                .readTree(response).get("accessToken").asText();
    }
}
