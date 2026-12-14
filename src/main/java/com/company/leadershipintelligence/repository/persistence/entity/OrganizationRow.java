package com.company.leadershipintelligence.repository.persistence.entity;

import java.time.Instant;

/** An organization of one company; status is ACTIVE or ARCHIVED. */
public record OrganizationRow(String id, String name, String status, Instant createdAt) {
}
