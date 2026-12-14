package com.company.leadershipintelligence.api.controller;

import com.company.leadershipintelligence.service.organization.OrganizationService;
import com.company.leadershipintelligence.api.request.RosterRequests.CreatePerson;
import com.company.leadershipintelligence.api.request.RosterRequests.CreateTeam;
import com.company.leadershipintelligence.api.request.RosterRequests.RenameTeam;
import com.company.leadershipintelligence.api.request.RosterRequests.UpdatePerson;
import com.company.leadershipintelligence.api.response.MemberResponse;
import com.company.leadershipintelligence.api.security.CurrentUser;
import com.company.leadershipintelligence.domain.exception.ScoringErrorCode;
import com.company.leadershipintelligence.domain.exception.ScoringException;
import com.company.leadershipintelligence.service.identity.MemberService;
import com.company.leadershipintelligence.service.identity.MemberView;
import jakarta.servlet.http.HttpServletRequest;
import com.company.leadershipintelligence.service.query.RunViews.PersonView;
import com.company.leadershipintelligence.service.query.RunViews.TeamView;
import com.company.leadershipintelligence.service.roster.RosterService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import com.company.leadershipintelligence.api.security.AuthenticatedCaller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Teams and the roster (decision D48). Owners and administrators only; the company comes from the signed-in membership and every
 * organization is checked against the organizations of that membership. Names and e-mail addresses are personal data: reads are audited and nothing is logged.
 */
@RestController
@RequestMapping("/api/v1")
@Tag(name = "Roster")
public class RosterController {

    private final RosterService roster;
    private final MemberService members;
    private final OrganizationService organizations;

    public RosterController(RosterService roster, MemberService members, OrganizationService organizations) {
        this.organizations = organizations;
        this.members = members;
        this.roster = roster;
    }

    @Operation(summary = "Teams of the caller organizations, optionally of one organization")
    @GetMapping("/teams")
    public List<TeamView> teams(@AuthenticationPrincipal AuthenticatedCaller caller, @RequestParam(required = false) String organizationId) {
        CurrentUser user = CurrentUser.from(caller);
        return roster.teams(user.tenantId(), user.scope(), organizationId);
    }

    @Operation(summary = "Create a team in an organization")
    @PostMapping("/teams")
    @ResponseStatus(HttpStatus.CREATED)
    public TeamView createTeam(@AuthenticationPrincipal AuthenticatedCaller caller, @Valid @RequestBody CreateTeam request) {
        CurrentUser user = CurrentUser.from(caller);
        return roster.createTeam(user.tenantId(), user.scope(), request.organizationId(), request.name());
    }

    @Operation(summary = "Rename a team")
    @PutMapping("/teams/{teamId}")
    public TeamView renameTeam(@AuthenticationPrincipal AuthenticatedCaller caller, @PathVariable String teamId, @Valid @RequestBody RenameTeam request) {
        CurrentUser user = CurrentUser.from(caller);
        return roster.renameTeam(user.tenantId(), user.scope(), teamId, request.name());
    }

    @Operation(summary = "People on the roster, optionally of one team (the read is audited)")
    @GetMapping("/people")
    public List<PersonView> people(@AuthenticationPrincipal AuthenticatedCaller caller, @RequestParam(required = false) String teamId) {
        CurrentUser user = CurrentUser.from(caller);
        return roster.people(user.tenantId(), user.scope(), user.actor(), teamId);
    }

    @Operation(summary = "Add a person to a team")
    @PostMapping("/people")
    @ResponseStatus(HttpStatus.CREATED)
    public PersonView createPerson(@AuthenticationPrincipal AuthenticatedCaller caller, @Valid @RequestBody CreatePerson request) {
        CurrentUser user = CurrentUser.from(caller);
        return roster.createPerson(user.tenantId(), user.scope(), user.actor(), request.teamId(), request.name(), request.email());
    }

    @Operation(summary = "Invite a person of the roster to answer questionnaires: a RESPONDENT-only invitation to their roster email address")
    @PostMapping("/people/{personId}/invite")
    @ResponseStatus(HttpStatus.CREATED)
    public MemberResponse invitePerson(@AuthenticationPrincipal AuthenticatedCaller caller, @PathVariable UUID personId, HttpServletRequest http) {
        CurrentUser user = CurrentUser.from(caller);
        UUID actor = Callers.person(caller);
        PersonView person = roster.person(user.tenantId(), user.scope(), personId);
        if (!person.active()) {
            throw new ScoringException(ScoringErrorCode.ROSTER_INVALID, "an inactive person cannot be invited", Map.of());
        }
        organizations.requireActive(user.tenantId(), person.organizationId());
        MemberView invited = members.invite(actor, user.tenantId().value(), person.email(), List.of("RESPONDENT"), List.of(person.organizationId()), Callers.client(http));
        return new MemberResponse(invited.id(), invited.email(), invited.displayName(), invited.status(), List.copyOf(invited.roles()),
                List.copyOf(invited.organizationIds()), invited.createdAt(), invited.updatedAt());
    }

    @Operation(summary = "Change a person team, name, e-mail address or active flag")
    @PutMapping("/people/{personId}")
    public PersonView updatePerson(@AuthenticationPrincipal AuthenticatedCaller caller, @PathVariable UUID personId, @Valid @RequestBody UpdatePerson request) {
        CurrentUser user = CurrentUser.from(caller);
        return roster.updatePerson(user.tenantId(), user.scope(), user.actor(), personId, request.teamId(), request.name(), request.email(),
                request.active());
    }
}
