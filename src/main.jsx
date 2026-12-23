import './utils/installPrompt';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import AppErrorBoundary from './components/common/AppErrorBoundary.jsx';
import App from './App.jsx';

// Recover once if a new deployment invalidated a lazy-loaded chunk.
const PRELOAD_RELOAD_KEY = 'wx-preload-reload';
window.addEventListener('vite:preloadError', async (event) => {
  try {
    if (!window.sessionStorage.getItem(PRELOAD_RELOAD_KEY)) {
      window.sessionStorage.setItem(PRELOAD_RELOAD_KEY, '1');
      event.preventDefault();
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg?.waiting) {
          reg.waiting.postMessage({ type: 'SKIP_WAITING' });
        }
        await reg?.update?.();
      }
      window.location.reload();
    }
  } catch {
    // ignore storage errors
  }
});

// Clear the guard once the fresh bundle has mounted successfully.
window.setTimeout(() => {
  try {
    window.sessionStorage.removeItem(PRELOAD_RELOAD_KEY);
  } catch {
    // ignore
  }
}, 4000);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </StrictMode>,
);
