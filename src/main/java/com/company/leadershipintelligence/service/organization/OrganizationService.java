package com.company.leadershipintelligence.service.organization;

import com.company.leadershipintelligence.domain.exception.ScoringErrorCode;
import com.company.leadershipintelligence.domain.exception.ScoringException;
import com.company.leadershipintelligence.domain.valueobject.TenantId;
import com.company.leadershipintelligence.repository.persistence.entity.OrganizationRow;
import com.company.leadershipintelligence.repository.persistence.repository.AccessAuditStore;
import com.company.leadershipintelligence.repository.persistence.repository.OrganizationStore;
import com.company.leadershipintelligence.service.command.OrganizationScope;
import com.company.leadershipintelligence.service.query.OrganizationView;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.regex.Pattern;

/**
 * The organizations of a company (decision D75). An organization is created on purpose; nothing else creates one. Its id is
 * permanent and belongs to the company. An archived organization keeps its history and takes nothing new: everything that writes
 * into an organization asks {@link #requireActive} first. Changes are recorded in the access audit.
 */
@Service
public class OrganizationService {

    public static final Pattern ID = Pattern.compile("[A-Za-z0-9][A-Za-z0-9._-]{0,63}");
    public static final int MAX_NAME = 200;
    private static final String ACTIVE = "ACTIVE";
    private static final String ARCHIVED = "ARCHIVED";

    private final OrganizationStore organizations;
    private final AccessAuditStore audit;
    private final ObjectMapper json;
    private final Clock clock;

    public OrganizationService(OrganizationStore organizations, AccessAuditStore audit, ObjectMapper json, Clock clock) {
        this.organizations = organizations;
        this.audit = audit;
        this.json = json;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public List<OrganizationView> list(TenantId tenant, OrganizationScope scope) {
        return organizations.list(tenant.value()).stream().filter(o -> scope.everything() || scope.organizationIds().contains(o.id()))
                .map(OrganizationService::view).toList();
    }

    /** Only someone who is not limited to a list may create: anyone else could not reach what they made. */
    @Transactional
    public OrganizationView create(TenantId tenant, OrganizationScope scope, String actor, String id, String name) {
        if (!scope.everything()) {
            throw new ScoringException(ScoringErrorCode.ORGANIZATION_ACCESS_DENIED,
                    "only someone with access to every organization can create one");
        }
        String cleanId = id == null ? "" : id.trim();
        if (!ID.matcher(cleanId).matches()) {
            throw invalid("an organization id uses 1 to 64 letters, digits, dots, underscores or hyphens and starts with a letter or digit");
        }
        if (!organizations.insert(tenant.value(), cleanId, name(name), clock.instant())) {
            throw new ScoringException(ScoringErrorCode.ORGANIZATION_ALREADY_EXISTS, "an organization with this id already exists");
        }
        record(tenant, actor, "ORGANIZATION_CREATED", cleanId);
        return view(organizations.find(tenant.value(), cleanId).orElseThrow());
    }

    @Transactional
    public OrganizationView rename(TenantId tenant, OrganizationScope scope, String actor, String id, String name) {
        scope.require(id);
        organizations.findForUpdate(tenant.value(), id).orElseThrow(OrganizationService::notFound);
        organizations.rename(tenant.value(), id, name(name));
        record(tenant, actor, "ORGANIZATION_RENAMED", id);
        return view(organizations.find(tenant.value(), id).orElseThrow());
    }

    /** Refused while an assessment run is open: closing it would have nowhere to put the result. */
    @Transactional
    public OrganizationView archive(TenantId tenant, OrganizationScope scope, String actor, String id) {
        scope.require(id);
        OrganizationRow row = organizations.findForUpdate(tenant.value(), id).orElseThrow(OrganizationService::notFound);
        if (ACTIVE.equals(row.status())) {
            if (organizations.hasOpenRun(tenant.value(), id)) {
                throw new ScoringException(ScoringErrorCode.ORGANIZATION_HAS_OPEN_RUNS,
                        "close the open assessment runs of this organization first", Map.of("organizationId", id));
            }
            organizations.setStatus(tenant.value(), id, ARCHIVED);
            record(tenant, actor, "ORGANIZATION_ARCHIVED", id);
        }
        return view(organizations.find(tenant.value(), id).orElseThrow());
    }

    @Transactional
    public OrganizationView restore(TenantId tenant, OrganizationScope scope, String actor, String id) {
        scope.require(id);
        OrganizationRow row = organizations.findForUpdate(tenant.value(), id).orElseThrow(OrganizationService::notFound);
        if (ARCHIVED.equals(row.status())) {
            organizations.setStatus(tenant.value(), id, ACTIVE);
            record(tenant, actor, "ORGANIZATION_RESTORED", id);
        }
        return view(organizations.find(tenant.value(), id).orElseThrow());
    }

    /**
     * The guard of every write into an organization: it exists in this company and is not archived. Called inside the writing
     * transaction it also keeps the organization from being archived until that transaction ends.
     */
    @Transactional
    public void requireActive(TenantId tenant, String id) {
        OrganizationRow row = organizations.findForShare(tenant.value(), id).orElseThrow(OrganizationService::notFound);
        if (!ACTIVE.equals(row.status())) {
            throw new ScoringException(ScoringErrorCode.ORGANIZATION_ARCHIVED, "the organization is archived", Map.of("organizationId", id));
        }
    }

    /** The first of these ids that is not an organization of the company, for member and token restrictions. */
    @Transactional(readOnly = true)
    public Optional<String> firstUnknown(String tenantId, Collection<String> ids) {
        return ids.stream().sorted().filter(id -> organizations.find(tenantId, id).isEmpty()).findFirst();
    }

    private void record(TenantId tenant, String actor, String action, String id) {
        audit.record(tenant.value(), actor, action, null, json.createObjectNode().put("organizationId", id).toString(), clock.instant());
    }

    private static String name(String name) {
        String clean = name == null ? "" : name.trim();
        if (clean.isEmpty() || clean.length() > MAX_NAME) {
            throw invalid("an organization name has 1 to " + MAX_NAME + " characters");
        }
        return clean;
    }

    private static ScoringException invalid(String message) {
        return new ScoringException(ScoringErrorCode.INVALID_ORGANIZATION, message);
    }

    private static ScoringException notFound() {
        return new ScoringException(ScoringErrorCode.ORGANIZATION_NOT_FOUND, "organization not found");
    }

    private static OrganizationView view(OrganizationRow row) {
        return new OrganizationView(row.id(), row.name(), row.status(), row.createdAt());
    }
}
