import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AppLayout } from './components/layout/AppLayout';
import { initPersistence } from './store/persistence';
import { $persistenceEnabled } from './store/uiStore';
import '@fontsource-variable/inter';
import './styles/global.css';
import './styles/apple.css';

const agentMode = new URLSearchParams(location.search).has('agent');
if (agentMode) {
  $persistenceEnabled.set(false);
} else {
  // The desktop app ships its files, so only the web app needs the offline service worker.
  if (import.meta.env.PROD && 'serviceWorker' in navigator && !window.iconglass) {
    addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(console.error), { once: true });
  }
}
const restored = agentMode ? Promise.resolve() : initPersistence();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppLayout />
  </StrictMode>
);

import('./agent/api').then(({ installAgentApi }) => installAgentApi(restored));
