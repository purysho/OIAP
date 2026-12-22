import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/oaip.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// The service worker is registered only in the web build. The desktop shell
// loads the bundled dist/ through oiap://bundle/ and never registers one.
if (typeof window !== 'undefined' && !__DESKTOP__ && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    try {
      navigator.serviceWorker.register('./sw.js').catch(() => {
        // Ignore registration failures in restricted/sandboxed preview contexts
      });
    } catch {
      // No-op when service workers are unavailable
    }
  });
}
