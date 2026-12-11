import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { ApolloProvider } from '@apollo/client/react';
import { createApolloClient } from './graphql/client';
import './index.css';
import App from './App.jsx';

// Guardar la ruta base de Vite para resolver endpoints REST en desarrollo y GitHub Pages
window.__APP_BASE_URL__ = import.meta.env.BASE_URL;

const apolloClient = createApolloClient(`${import.meta.env.BASE_URL}graphql`);
const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

async function enableMocking() {
  // Mantiene MSW activo en desarrollo y en el build estático (GitHub Pages),
  // salvo que se desactive explícitamente con VITE_MSW_ENABLED=false
  const mocksHabilitados =
    import.meta.env.DEV || import.meta.env.VITE_MSW_ENABLED !== 'false';

  if (!mocksHabilitados) {
    return;
  }

  const { worker } = await import('./mocks/browser');
  const { graphql, http, HttpResponse } = await import('msw');

  // Exponer MSW para controlarlo desde pruebas E2E (Cypress)
  window.msw = { worker, graphql, http, HttpResponse };

  return worker.start({
    serviceWorker: {
      url: `${import.meta.env.BASE_URL}mockServiceWorker.js`,
      options: { scope: import.meta.env.BASE_URL },
    },
    onUnhandledRequest: 'warn',
  });
}

enableMocking()
  .catch((error) => {
    console.error('No se pudo inicializar el Mock Service Worker:', error);
  })
  .finally(() => {
    createRoot(document.getElementById('root')).render(
      <StrictMode>
        <ApolloProvider client={apolloClient}>
          <BrowserRouter basename={basename}>
            <App />
          </BrowserRouter>
        </ApolloProvider>
      </StrictMode>,
    );
  });
