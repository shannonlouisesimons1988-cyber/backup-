import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { registerServiceWorker } from './lib/pwa';
import { errorMonitoring, setupGlobalErrorHandlers } from './lib/errorMonitoring';

registerServiceWorker();

// Initialize error monitoring (only if DSN is configured)
if (import.meta.env.VITE_SENTRY_DSN) {
  errorMonitoring.initialize().catch(err => {
    console.warn('Failed to initialize error monitoring:', err);
  });
  setupGlobalErrorHandlers();
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
