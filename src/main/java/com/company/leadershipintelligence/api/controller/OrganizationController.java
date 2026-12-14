package com.company.leadershipintelligence.api.controller;

import com.company.leadershipintelligence.api.request.OrganizationRequests.CreateOrganization;
import com.company.leadershipintelligence.api.request.OrganizationRequests.RenameOrganization;
import com.company.leadershipintelligence.api.security.AuthenticatedCaller;
import com.company.leadershipintelligence.api.security.CurrentUser;
import com.company.leadershipintelligence.service.organization.OrganizationService;
import com.company.leadershipintelligence.service.query.OrganizationView;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * The organizations of the signed-in company (decision D75). Every company role reads them; owners and administrators change
 * them. The company comes from the membership or token, never from the request.
 */
@RestController
@RequestMapping("/api/v1/organizations")
@Tag(name = "Organizations")
public class OrganizationController {

    private final OrganizationService organizations;

    public OrganizationController(OrganizationService organizations) {
        this.organizations = organizations;
    }

    @Operation(summary = "The organizations the caller can reach, archived ones included")
    @GetMapping
    public List<OrganizationView> list(@AuthenticationPrincipal AuthenticatedCaller caller) {
        CurrentUser user = CurrentUser.from(caller);
        return organizations.list(user.tenantId(), user.scope());
    }

    @Operation(summary = "Create an organization; needs access to every organization")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrganizationView create(@AuthenticationPrincipal AuthenticatedCaller caller, @Valid @RequestBody CreateOrganization request) {
        CurrentUser user = CurrentUser.from(caller);
        return organizations.create(user.tenantId(), user.scope(), user.actor(), request.id(), request.name());
    }

    @Operation(summary = "Change the name of an organization")
    @PutMapping("/{organizationId}")
    public OrganizationView rename(@AuthenticationPrincipal AuthenticatedCaller caller, @PathVariable String organizationId,
                                   @Valid @RequestBody RenameOrganization request) {
        CurrentUser user = CurrentUser.from(caller);
        return organizations.rename(user.tenantId(), user.scope(), user.actor(), organizationId, request.name());
    }

    @Operation(summary = "Archive an organization: history stays, nothing new is accepted")
    @PostMapping("/{organizationId}/archive")
    public OrganizationView archive(@AuthenticationPrincipal AuthenticatedCaller caller, @PathVariable String organizationId) {
        CurrentUser user = CurrentUser.from(caller);
        return organizations.archive(user.tenantId(), user.scope(), user.actor(), organizationId);
    }

    @Operation(summary = "Restore an archived organization")
    @PostMapping("/{organizationId}/restore")
    public OrganizationView restore(@AuthenticationPrincipal AuthenticatedCaller caller, @PathVariable String organizationId) {
        CurrentUser user = CurrentUser.from(caller);
        return organizations.restore(user.tenantId(), user.scope(), user.actor(), organizationId);
    }
}
