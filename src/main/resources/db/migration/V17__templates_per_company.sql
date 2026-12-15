-- A template id belongs to the company (decision D76): the keys are (tenant_id, id) and (tenant_id, template_id, version), so two
-- companies may use the same id without sharing a row.
alter table assessment                  drop constraint assessment_template_id_template_version_fkey;
alter table assessment_template_version drop constraint assessment_template_version_template_id_fkey;
alter table assessment_template_version drop constraint assessment_template_version_pkey;
alter table assessment_template         drop constraint assessment_template_pkey;

alter table assessment_template add primary key (tenant_id, id);
drop index ix_assessment_template_tenant;

-- A company that used an id first taken by another has no template or version row of its own yet. It gets them here, from what
-- it already refers to; the id is the name.
insert into assessment_template (id, tenant_id, name)
select r.template_id, r.tenant_id, r.template_id
from (
    select tenant_id, template_id from assessment
    union select tenant_id, template_id from assessment_template_version
) r
on conflict (tenant_id, id) do nothing;

alter table assessment_template_version add primary key (tenant_id, template_id, version);

insert into assessment_template_version (template_id, version, tenant_id)
select distinct template_id, template_version, tenant_id from assessment
on conflict (tenant_id, template_id, version) do nothing;

alter table assessment_template_version
    add constraint fk_template_version_template foreign key (tenant_id, template_id) references assessment_template (tenant_id, id);
alter table assessment
    add constraint fk_assessment_template_version foreign key (tenant_id, template_id, template_version)
        references assessment_template_version (tenant_id, template_id, version);
