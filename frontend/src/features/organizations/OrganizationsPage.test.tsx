import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { useSession } from '@/stores/session';
import { acme, API, configureSession, csrfHandler, signedIn } from '@/tests/session';
import { renderRoutes } from '@/tests/utils';
import { OrganizationsPage } from './OrganizationsPage';

const server = setupServer();
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

let items: { id: string; name: string; status: string }[];
beforeEach(() => {
  configureSession();
  useSession.setState({ organizationId: null });
  items = [{ id: 'sales', name: 'Sales', status: 'ACTIVE' }];
  server.use(
    csrfHandler,
    http.get(`${API}/organizations`, () => HttpResponse.json(items)),
  );
});

const render = (allOrganizations = true, refresh = async () => undefined) =>
  renderRoutes([{ path: '/organizations', element: <OrganizationsPage /> }], {
    route: '/organizations',
    auth: signedIn({ company: acme(['OWNER'], ['sales'], allOrganizations), refresh }),
  });

describe('OrganizationsPage', () => {
  it('adds an organization, selects it and reads the membership again', async () => {
    let sent: unknown;
    server.use(
      http.post(`${API}/organizations`, async ({ request }) => {
        sent = await request.json();
        items = [...items, { id: 'ops', name: 'Operations', status: 'ACTIVE' }];
        return HttpResponse.json(items[1], { status: 201 });
      }),
    );
    const refresh = vi.fn(async () => undefined);
    render(true, refresh);
    await userEvent.type(screen.getByLabelText('Organization id'), 'ops');
    await userEvent.type(screen.getByLabelText('Organization name'), ' Operations ');
    await userEvent.click(screen.getByRole('button', { name: 'Add organization' }));
    expect(await screen.findByRole('listitem', { name: 'Organization Operations' })).toBeInTheDocument();
    expect(sent).toEqual({ id: 'ops', name: 'Operations' });
    expect(useSession.getState().organizationId).toBe('ops');
    expect(refresh).toHaveBeenCalled();
  });

  it('refuses an id the server would refuse, without asking it', async () => {
    render();
    await userEvent.type(screen.getByLabelText('Organization id'), 'a b');
    await userEvent.click(screen.getByRole('button', { name: 'Add organization' }));
    expect(screen.getByText(/starting with a letter or digit/)).toBeInTheDocument();
    expect(screen.getByText('Enter a name.')).toBeInTheDocument();
  });

  it('archives only after a confirmation, and restores', async () => {
    server.use(
      http.post(`${API}/organizations/sales/archive`, () => {
        items = [{ id: 'sales', name: 'Sales', status: 'ARCHIVED' }];
        return HttpResponse.json(items[0]);
      }),
      http.post(`${API}/organizations/sales/restore`, () => {
        items = [{ id: 'sales', name: 'Sales', status: 'ACTIVE' }];
        return HttpResponse.json(items[0]);
      }),
    );
    render();
    const row = await screen.findByRole('listitem', { name: 'Organization Sales' });
    await userEvent.click(within(row).getByRole('button', { name: 'Archive' }));
    expect(within(row).getByText(/takes no new teams/)).toBeInTheDocument();
    await userEvent.click(within(row).getByRole('button', { name: 'Archive organization' }));
    await waitFor(() => expect(within(row).getByText('Archived')).toBeInTheDocument());
    await userEvent.click(within(row).getByRole('button', { name: 'Restore' }));
    await waitFor(() => expect(within(row).getByText('Active')).toBeInTheDocument());
  });

  it('renames', async () => {
    let sent: unknown;
    server.use(
      http.put(`${API}/organizations/sales`, async ({ request }) => {
        sent = await request.json();
        items = [{ id: 'sales', name: 'Sales EMEA', status: 'ACTIVE' }];
        return HttpResponse.json(items[0]);
      }),
    );
    render();
    const row = await screen.findByRole('listitem', { name: 'Organization Sales' });
    await userEvent.click(within(row).getByRole('button', { name: 'Rename' }));
    await userEvent.type(within(row).getByLabelText('New name'), ' EMEA');
    await userEvent.click(within(row).getByRole('button', { name: 'Save' }));
    expect(await screen.findByRole('listitem', { name: 'Organization Sales EMEA' })).toBeInTheDocument();
    expect(sent).toEqual({ name: 'Sales EMEA' });
  });

  it('offers no new organization to someone limited to a list', () => {
    render(false);
    expect(screen.queryByRole('button', { name: 'Add organization' })).not.toBeInTheDocument();
    expect(screen.getByText(/access to every organization/)).toBeInTheDocument();
  });
});
