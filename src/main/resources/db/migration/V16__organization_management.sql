-- Organization management (decision D75). An organization is created on purpose, can be archived, and its id belongs to the
-- company: the key is (tenant_id, id), so two companies may use the same id.
alter table organization
    add column status varchar(8) not null default 'ACTIVE' check (status in ('ACTIVE', 'ARCHIVED'));

alter table assessment     drop constraint assessment_organization_id_fkey;
alter table scoring_run    drop constraint scoring_run_organization_id_fkey;
alter table team           drop constraint team_organization_id_fkey;
alter table assessment_run drop constraint assessment_run_organization_id_fkey;

alter table organization drop constraint organization_pkey;
alter table organization add primary key (tenant_id, id);
drop index ix_organization_tenant;

-- Every organization a company already refers to must exist for that company. Rows written for an organization that another
-- company owned, and lists of members and tokens that name one not yet created, get their own row here; the id is the name.
insert into organization (id, tenant_id, name)
select r.organization_id, r.tenant_id, r.organization_id
from (
    select tenant_id, organization_id from assessment
    union select tenant_id, organization_id from scoring_run
    union select tenant_id, organization_id from team
    union select tenant_id, organization_id from assessment_run
    union select m.tenant_id, o.organization_id from company_membership_organization o join company_membership m on m.id = o.membership_id
    union select t.tenant_id, o.organization_id from api_token_organization o join api_token t on t.id = o.token_id
    union select tenant_id, scope_id from scoring_configuration where scope_type = 'ORGANIZATION'
) r
on conflict (tenant_id, id) do nothing;

alter table assessment     add constraint fk_assessment_organization     foreign key (tenant_id, organization_id) references organization (tenant_id, id);
alter table scoring_run    add constraint fk_scoring_run_organization    foreign key (tenant_id, organization_id) references organization (tenant_id, id);
alter table team           add constraint fk_team_organization           foreign key (tenant_id, organization_id) references organization (tenant_id, id);
alter table assessment_run add constraint fk_assessment_run_organization foreign key (tenant_id, organization_id) references organization (tenant_id, id);
