import '@testing-library/jest-dom';
import { server } from './mocks/server';
import { resetMockDB } from './mocks/handlers';
import { limpiarCacheFetch } from './hooks/useFetch';

beforeAll(() => {
  globalThis.__APP_BASE_URL__ = '/';
  server.listen({ onUnhandledRequest: 'error' });
});

afterEach(() => {
  globalThis.__APP_BASE_URL__ = '/';
  server.resetHandlers();
  resetMockDB();
  limpiarCacheFetch();
  if (typeof window !== 'undefined' && window.localStorage) {
    window.localStorage.clear();
  }
});

afterAll(() => {
  server.close();
});
