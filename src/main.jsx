import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

async function enableMocking() {
  // Mantiene MSW activo en desarrollo y en el build estático (GitHub Pages),
  // salvo que se desactive explícitamente con VITE_MSW_ENABLED=false
  const mocksHabilitados =
    import.meta.env.DEV || import.meta.env.VITE_MSW_ENABLED !== 'false';

  if (!mocksHabilitados) {
    return;
  }

  const { worker } = await import('./mocks/browser');

  return worker.start({
    serviceWorker: {
      url: `${import.meta.env.BASE_URL}mockServiceWorker.js`,
      options: { scope: import.meta.env.BASE_URL },
    },
    onUnhandledRequest: 'bypass',
  });
}

enableMocking()
  .catch((error) => {
    console.error('No se pudo inicializar el Mock Service Worker:', error);
  })
  .finally(() => {
    createRoot(document.getElementById('root')).render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
  });
