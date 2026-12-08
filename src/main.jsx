import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';
import { isTelebirrMiniApp } from './lib/telebirr.js';

// The website remains the fallback; Telebirr injects its native bridge when
// this same app is opened inside the approved SuperApp Mini App container.
if (isTelebirrMiniApp()) {
  document.documentElement.dataset.platform = 'telebirr-mini-app';
} else {
  document.documentElement.dataset.platform = 'web';
}

// Register the PWA worker only for production builds. Its URL follows Vite's
// base path so the app works both on GitHub Pages and on a root-domain host.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const workerUrl = new URL('sw.js', import.meta.env.BASE_URL);
    navigator.serviceWorker.register(workerUrl, { scope: import.meta.env.BASE_URL })
      .catch((error) => console.warn('MEA BOKO offline support could not start:', error));
  });
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode><App /></React.StrictMode>,
);
