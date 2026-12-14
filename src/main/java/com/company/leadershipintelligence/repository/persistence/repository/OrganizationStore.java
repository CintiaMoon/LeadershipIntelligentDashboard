package com.company.leadershipintelligence.repository.persistence.repository;

import com.company.leadershipintelligence.repository.persistence.entity.OrganizationRow;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

/** The organizations of a company (decision D75). Every method takes the tenant: an id means nothing without it. */
@Repository
public class OrganizationStore {

    private static final String SELECT = "select id, name, status, created_at from organization where tenant_id = ? ";
    private static final RowMapper<OrganizationRow> ROW = (r, i) -> new OrganizationRow(r.getString("id"), r.getString("name"), r.getString("status"),
            r.getTimestamp("created_at").toInstant());

    private final JdbcTemplate jdbc;

    public OrganizationStore(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public List<OrganizationRow> list(String tenantId) {
        return jdbc.query(SELECT + "order by lower(name), id", ROW, tenantId);
    }

    public Optional<OrganizationRow> find(String tenantId, String id) {
        return jdbc.query(SELECT + "and id = ?", ROW, tenantId, id).stream().findFirst();
    }

    /** The row, locked against a change of status until the transaction ends; writers may hold this at the same time. */
    public Optional<OrganizationRow> findForShare(String tenantId, String id) {
        return jdbc.query(SELECT + "and id = ? for share", ROW, tenantId, id).stream().findFirst();
    }

    /** The row, locked for a change of status: waits for the writers that hold it. */
    public Optional<OrganizationRow> findForUpdate(String tenantId, String id) {
        return jdbc.query(SELECT + "and id = ? for update", ROW, tenantId, id).stream().findFirst();
    }

    /** False when the company already has an organization with this id. */
    @Transactional
    public boolean insert(String tenantId, String id, String name, Instant now) {
        return jdbc.update("insert into organization (id, tenant_id, name, created_at) values (?, ?, ?, ?) on conflict (tenant_id, id) do nothing",
                id, tenantId, name, Timestamp.from(now)) == 1;
    }

    @Transactional
    public void rename(String tenantId, String id, String name) {
        jdbc.update("update organization set name = ? where tenant_id = ? and id = ?", name, tenantId, id);
    }

    @Transactional
    public void setStatus(String tenantId, String id, String status) {
        jdbc.update("update organization set status = ? where tenant_id = ? and id = ?", status, tenantId, id);
    }

    public boolean hasOpenRun(String tenantId, String id) {
        Integer open = jdbc.queryForObject("select count(*) from assessment_run where tenant_id = ? and organization_id = ? and status = 'OPEN'",
                Integer.class, tenantId, id);
        return open != null && open > 0;
    }
}
