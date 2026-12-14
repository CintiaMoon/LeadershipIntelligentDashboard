package com.company.leadershipintelligence.api.controller;

import com.company.leadershipintelligence.repository.configuration.ConfigurationSamples;
import com.company.leadershipintelligence.service.ConfigurationService;
import com.company.leadershipintelligence.service.command.Approval;
import com.company.leadershipintelligence.service.command.Caller;
import com.company.leadershipintelligence.service.command.ConfigurationTarget;
import com.company.leadershipintelligence.service.query.ConfigurationVersionView;
import com.company.leadershipintelligence.support.PostgresIntegrationTest;
import com.company.leadershipintelligence.support.TestCallers;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Creating, renaming, archiving and restoring the organizations of a company (decision D75). */
@AutoConfigureMockMvc
class OrganizationApiIntegrationTest extends PostgresIntegrationTest {

    private static final String PATH = "/api/v1/organizations";

    @Autowired
    MockMvc mvc;

    @Autowired
    ConfigurationService configurations;

    @BeforeEach
    void setUp() {
        tenant("om-a");
        tenant("om-b");
        Caller platform = Caller.platform("ops");
        ConfigurationVersionView draft = configurations.createDraft(platform, ConfigurationTarget.platform(), "platform", ConfigurationSamples.sampleText());
        configurations.submitForValidation(platform, draft.id());
        configurations.activate(platform, draft.id(), new Approval("approver", null));
    }

    /** A caller without an organization list: reaches every organization of the company. */
    private static RequestPostProcessor everyOrganization(String tenant, String role) {
        return TestCallers.callerInAllOrganizations("user-1", tenant, List.of("sales"), List.of(role));
    }

    private static RequestPostProcessor admin() {
        return everyOrganization("om-a", "ADMIN");
    }

    private static RequestPostProcessor limited(String role, String... organizations) {
        return TestCallers.caller("user-2", "om-a", List.of(organizations), null, List.of(role));
    }

    private ResultActions send(RequestPostProcessor who, String url, String body) throws Exception {
        return mvc.perform(post(url).with(who).contentType(MediaType.APPLICATION_JSON).content(body));
    }

    private ResultActions create(RequestPostProcessor who, String id, String name) throws Exception {
        return send(who, PATH, "{\"id\":\"" + id + "\",\"name\":\"" + name + "\"}");
    }

    private ResultActions calculate(RequestPostProcessor who, String organization) throws Exception {
        return send(who, "/api/v1/calculate", "{\"assessment\":{\"organizationId\":\"" + organization + "\",\"templateId\":\"tpl-1\","
                + "\"templateVersion\":\"1\",\"status\":\"COMPLETED\",\"completedAt\":\"2026-11-01T09:00:00Z\"},\"inputs\":["
                + "{\"questionId\":\"Q01\",\"answer\":4},{\"questionId\":\"Q02\",\"answer\":\"OFTEN\"},{\"questionId\":\"Q03\",\"answer\":true},"
                + "{\"questionId\":\"Q04\",\"answer\":\"fine\"},{\"questionId\":\"Q05\",\"answer\":60}]}");
    }

    @Test
    void anOrganizationIsCreatedRenamedAndListedAndEveryChangeIsAudited() throws Exception {
        create(admin(), "sales", "Sales").andExpect(status().isCreated()).andExpect(jsonPath("$.id").value("sales"))
                .andExpect(jsonPath("$.name").value("Sales")).andExpect(jsonPath("$.status").value("ACTIVE"));
        mvc.perform(put(PATH + "/sales").with(admin()).contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"Sales EMEA\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.name").value("Sales EMEA"));
        mvc.perform(get(PATH).with(everyOrganization("om-a", "VIEWER"))).andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1)).andExpect(jsonPath("$[0].name").value("Sales EMEA"));
        assertThat(jdbc.queryForList("select action from scoring_access_audit where tenant_id = 'om-a' and action like 'ORGANIZATION%' order by id", String.class))
                .containsExactly("ORGANIZATION_CREATED", "ORGANIZATION_RENAMED");
    }

    @Test
    void idsAreCheckedAndBelongToTheirCompany() throws Exception {
        for (String bad : List.of("-x", "a b", "a/b", "x".repeat(65))) {
            create(admin(), bad, "Name").andExpect(status().is4xxClientError());
        }
        create(admin(), "sales", "  ").andExpect(status().isBadRequest());
        create(admin(), "sales", "Sales").andExpect(status().isCreated());
        create(admin(), "sales", "Again").andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("ORGANIZATION_ALREADY_EXISTS"));
        // another company may use the same id, and each sees only its own
        create(everyOrganization("om-b", "ADMIN"), "sales", "Their sales").andExpect(status().isCreated());
        mvc.perform(get(PATH).with(admin())).andExpect(jsonPath("$.length()").value(1)).andExpect(jsonPath("$[0].name").value("Sales"));
        calculate(admin(), "sales").andExpect(status().isOk());
        calculate(everyOrganization("om-b", "ADMIN"), "sales").andExpect(status().isOk());
        mvc.perform(get("/api/v1/scoring-runs?organizationId=sales").with(admin())).andExpect(jsonPath("$.items.length()").value(1));
    }

    @Test
    void templateIdsBelongToTheirCompany() throws Exception {
        organization("om-a", "sales");
        organization("om-b", "sales");
        calculate(admin(), "sales").andExpect(status().isOk());
        calculate(everyOrganization("om-b", "ADMIN"), "sales").andExpect(status().isOk());

        assertThat(jdbc.queryForList("select tenant_id || '/' || id from assessment_template order by 1", String.class))
                .containsExactly("om-a/tpl-1", "om-b/tpl-1");
        assertThat(jdbc.queryForList("select tenant_id || '/' || template_id || '/' || version from assessment_template_version order by 1", String.class))
                .containsExactly("om-a/tpl-1/1", "om-b/tpl-1/1");
    }

    @Test
    void onlyAdministratorsChangeOrganizationsAndOnlyWithinTheirReach() throws Exception {
        organization("om-a", "org-1", "org-2");
        for (String role : List.of("ENGINEERING_LEADER", "ANALYST", "VIEWER")) {
            create(everyOrganization("om-a", role), "no", "No").andExpect(status().isForbidden());
        }
        create(limited("ADMIN", "org-1"), "no", "No").andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ORGANIZATION_ACCESS_DENIED"));
        mvc.perform(put(PATH + "/org-2").with(limited("ADMIN", "org-1")).contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"X\"}"))
                .andExpect(status().isForbidden());
        send(limited("ADMIN", "org-1"), PATH + "/org-2/archive", "").andExpect(status().isForbidden());
        send(limited("ADMIN", "org-1"), PATH + "/org-1/archive", "").andExpect(status().isOk());
        mvc.perform(get(PATH).with(limited("VIEWER", "org-1"))).andExpect(jsonPath("$.length()").value(1));
        send(admin(), PATH + "/nowhere/archive", "").andExpect(status().isNotFound()).andExpect(jsonPath("$.code").value("ORGANIZATION_NOT_FOUND"));
    }

    @Test
    void anArchivedOrganizationKeepsItsHistoryAndTakesNothingNew() throws Exception {
        create(admin(), "sales", "Sales").andExpect(status().isCreated());
        String scored = calculate(admin(), "sales").andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        String assessment = com.jayway.jsonpath.JsonPath.read(scored, "$.assessmentId");

        send(admin(), PATH + "/sales/archive", "").andExpect(status().isOk()).andExpect(jsonPath("$.status").value("ARCHIVED"));

        calculate(admin(), "sales").andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("ORGANIZATION_ARCHIVED"));
        send(admin(), "/api/v1/assessments/" + assessment + "/score/recalculate", "").andExpect(status().isConflict());
        send(admin(), "/api/v1/teams", "{\"organizationId\":\"sales\",\"name\":\"T\"}").andExpect(status().isConflict());
        send(admin(), "/api/v1/configuration/versions", "{\"scope\":\"ORGANIZATION\",\"organizationId\":\"sales\"}")
                .andExpect(status().isConflict());
        // an identical scoring is the stored run again, not a new one
        send(admin(), "/api/v1/assessments/" + assessment + "/score", "").andExpect(status().isOk());
        mvc.perform(get("/api/v1/scoring-runs?organizationId=sales").with(admin())).andExpect(jsonPath("$.items.length()").value(1));
        mvc.perform(get("/api/v1/organizations/sales/dashboard").with(admin())).andExpect(status().isOk());

        send(admin(), PATH + "/sales/restore", "").andExpect(status().isOk()).andExpect(jsonPath("$.status").value("ACTIVE"));
        calculate(admin(), "sales").andExpect(status().isOk());
    }

    @Test
    void nothingElseCreatesAnOrganization() throws Exception {
        calculate(admin(), "typo").andExpect(status().isNotFound()).andExpect(jsonPath("$.code").value("ORGANIZATION_NOT_FOUND"));
        send(admin(), "/api/v1/teams", "{\"organizationId\":\"typo\",\"name\":\"T\"}").andExpect(status().isNotFound());
        assertThat(jdbc.queryForObject("select count(*) from organization where tenant_id = 'om-a'", Integer.class)).isZero();
    }
}
