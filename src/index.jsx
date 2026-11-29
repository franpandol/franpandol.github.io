import React from 'react';
import ReactDOM from 'react-dom/client';
// Self-hosted fonts (no third-party request); Latin subset only (covers Spanish), only the weights the site uses.
import '@fontsource/plus-jakarta-sans/latin-400.css';
import '@fontsource/plus-jakarta-sans/latin-500.css';
import '@fontsource/plus-jakarta-sans/latin-600.css';
import '@fontsource/plus-jakarta-sans/latin-700.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import './i18n';
import './index.css';
import App from './App';

const container = document.getElementById('root');
const app = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Prerendered pages record which path they were rendered for. Hydrate only when it matches
// the current URL; otherwise (dev server, or 404.html served for an unknown URL) render fresh.
if (container.hasChildNodes() && container.dataset.path === window.location.pathname) {
  ReactDOM.hydrateRoot(container, app);
} else {
  ReactDOM.createRoot(container).render(app);
}
