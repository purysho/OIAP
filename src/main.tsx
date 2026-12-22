import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/oaip.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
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
