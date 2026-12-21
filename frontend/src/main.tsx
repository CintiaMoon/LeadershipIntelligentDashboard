import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { AppProviders } from '@/app/providers/AppProviders';
import { createRouter } from '@/app/router/router';
import { brand } from '@/brand';
import { initTheme } from '@/stores/theme';
import './index.css';

// The application has no service worker; remove any left on this origin by another app, which would serve a stale shell.
if ('serviceWorker' in navigator) {
  void navigator.serviceWorker.getRegistrations().then((registrations) => registrations.forEach((r) => void r.unregister()));
}

initTheme();
document.title = brand.productName;
const router = createRouter();

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  </StrictMode>,
);
