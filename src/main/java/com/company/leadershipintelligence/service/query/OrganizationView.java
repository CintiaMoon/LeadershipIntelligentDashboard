package com.company.leadershipintelligence.service.query;

import java.time.Instant;

public record OrganizationView(String id, String name, String status, Instant createdAt) {
}
