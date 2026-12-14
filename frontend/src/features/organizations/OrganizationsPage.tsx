import { useState } from 'react';
import { useAuth } from '@/app/providers/auth-context';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { FormError, inputClass } from '@/components/ui/Form';
import { PageHeader } from '@/components/ui/PageHeader';
import { QuerySection } from '@/components/ui/QuerySection';
import { EmptyState } from '@/components/ui/StateViews';
import { useArchiveOrganization, useCreateOrganization, useOrganizations, useRenameOrganization, useRestoreOrganization } from '@/services/queries/hooks';
import { useSession } from '@/stores/session';
import type { OrganizationView } from '@/types/api';

/** The server decides; this only saves a round trip for the obvious mistake. */
const ID = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;

function AddOrganization() {
  const create = useCreateOrganization();
  const { refresh } = useAuth();
  const setOrganization = useSession((s) => s.setOrganization);
  const [id, setId] = useState('');
  const [name, setName] = useState('');
  const [problems, setProblems] = useState<{ id?: string; name?: string }>({});
  return (
    <Card>
      <CardHeader title="Add an organization" description="Assessments, teams and results belong to an organization. The id is permanent; the name can change." />
      <form
        noValidate
        className="flex flex-wrap items-start gap-3 p-5"
        onSubmit={(e) => {
          e.preventDefault();
          const next: { id?: string; name?: string } = {};
          if (!ID.test(id.trim())) next.id = 'Use up to 64 letters, digits, dots, underscores or hyphens, starting with a letter or digit.';
          if (!name.trim()) next.name = 'Enter a name.';
          setProblems(next);
          if (next.id || next.name) return;
          create.mutate(
            { id: id.trim(), name: name.trim() },
            {
              onSuccess: () => {
                setOrganization(id.trim());
                setId('');
                setName('');
                // the organizations of the membership are read again, so every screen knows the new one
                void refresh?.();
              },
            },
          );
        }}
      >
        <div className="min-w-48 flex-1">
          <label htmlFor="organization-id" className="text-sm font-medium">
            Organization id
          </label>
          <input id="organization-id" type="text" maxLength={64} className={inputClass} value={id} onChange={(e) => setId(e.target.value)} aria-invalid={!!problems.id} aria-describedby="organization-id-error" />
          <p id="organization-id-error" role="alert" className="mt-1 text-xs text-risk-critical">
            {problems.id}
          </p>
        </div>
        <div className="min-w-56 flex-1">
          <label htmlFor="organization-name" className="text-sm font-medium">
            Organization name
          </label>
          <input id="organization-name" type="text" maxLength={200} className={inputClass} value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!problems.name} aria-describedby="organization-name-error" />
          <p id="organization-name-error" role="alert" className="mt-1 text-xs text-risk-critical">
            {problems.name}
          </p>
        </div>
        <Button type="submit" variant="primary" className="mt-6" disabled={create.isPending}>
          {create.isPending ? 'Adding' : 'Add organization'}
        </Button>
      </form>
      {create.error && (
        <div className="px-5 pb-5">
          <FormError error={create.error} />
        </div>
      )}
    </Card>
  );
}

function OrganizationItem({ organization }: { organization: OrganizationView }) {
  const id = organization.id as string;
  const current = organization.name as string;
  const archived = organization.status === 'ARCHIVED';
  const rename = useRenameOrganization();
  const archive = useArchiveOrganization();
  const restore = useRestoreOrganization();
  const [mode, setMode] = useState<'view' | 'rename' | 'archive'>('view');
  const [name, setName] = useState(current);
  const error = rename.error ?? archive.error ?? restore.error;
  return (
    <li className="space-y-3 px-5 py-4" aria-label={`Organization ${current}`}>
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-medium">{current}</p>
          <p className="font-mono text-xs text-ink-soft">{id}</p>
        </div>
        <Badge tone={archived ? 'neutral' : 'ok'}>{archived ? 'Archived' : 'Active'}</Badge>
        <Button
          variant="ghost"
          onClick={() => {
            setName(current);
            setMode('rename');
          }}
        >
          Rename
        </Button>
        {archived ? (
          <Button variant="secondary" onClick={() => restore.mutate(id)} disabled={restore.isPending}>
            Restore
          </Button>
        ) : (
          <Button variant="ghost" onClick={() => setMode('archive')}>
            Archive
          </Button>
        )}
      </div>
      {mode === 'rename' && (
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim()) rename.mutate({ id, name: name.trim() }, { onSuccess: () => setMode('view') });
          }}
        >
          <label className="min-w-56 flex-1 text-sm font-medium">
            New name
            <input type="text" maxLength={200} className={inputClass} value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <Button type="submit" variant="primary" disabled={rename.isPending || !name.trim()}>
            Save
          </Button>
          <Button variant="ghost" onClick={() => setMode('view')}>
            Cancel
          </Button>
        </form>
      )}
      {mode === 'archive' && !archived && (
        <div role="group" aria-label="Confirm archiving" className="flex flex-wrap items-center gap-3 text-sm">
          <p className="flex-1 text-ink-soft">Its history stays readable. It takes no new teams, assessments or scores until it is restored.</p>
          <Button variant="secondary" onClick={() => archive.mutate(id, { onSuccess: () => setMode('view') })} disabled={archive.isPending}>
            Archive organization
          </Button>
          <Button variant="ghost" onClick={() => setMode('view')}>
            Cancel
          </Button>
        </div>
      )}
      {error && <FormError error={error} />}
    </li>
  );
}

/** The organizations of the company (decision D75): create, rename, archive and restore. Owners and administrators. */
export function OrganizationsPage() {
  const { company } = useAuth();
  const organizations = useOrganizations();
  const mayCreate = company?.allOrganizations === true;
  return (
    <div className="space-y-6">
      <PageHeader title="Organizations" subtitle="The parts of your company that are assessed. Each has its own teams, assessments and results." />
      {mayCreate ? (
        <AddOrganization />
      ) : (
        <p className="text-sm text-ink-soft">Only someone with access to every organization can add one.</p>
      )}
      <QuerySection query={organizations} label="the organizations">
        {() => {
          const items = organizations.data ?? [];
          if (items.length === 0) {
            return <EmptyState title="No organizations yet" description="Add the first one to start assessing." />;
          }
          return (
            <Card>
              <ul className="divide-y divide-line">
                {items.map((o) => (
                  <OrganizationItem key={o.id} organization={o} />
                ))}
              </ul>
            </Card>
          );
        }}
      </QuerySection>
    </div>
  );
}
