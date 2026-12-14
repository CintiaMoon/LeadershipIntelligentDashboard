package com.company.leadershipintelligence.api.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Bodies of the organization endpoints (decision D75). Unknown fields are rejected. */
public final class OrganizationRequests {

    private OrganizationRequests() {
    }

    public record CreateOrganization(@NotBlank @Size(max = 64) String id, @NotBlank @Size(max = 200) String name) {
    }

    public record RenameOrganization(@NotBlank @Size(max = 200) String name) {
    }
}
