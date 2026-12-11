import '@testing-library/jest-dom';
import { server } from './mocks/server';
import { resetMockDB } from './mocks/handlers';
import { limpiarCacheFetch } from './hooks/useFetch';

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' });
});

afterEach(() => {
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
