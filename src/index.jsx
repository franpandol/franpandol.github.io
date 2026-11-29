import React from 'react';
import ReactDOM from 'react-dom/client';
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
