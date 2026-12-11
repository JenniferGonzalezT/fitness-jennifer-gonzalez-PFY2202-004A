import { describe, test, expect } from '@jest/globals';
import { Suspense } from 'react';
import { Route, Routes } from 'react-router';
import { screen } from '@testing-library/react';
import { renderConProveedores } from '../../test-utils/renderConProveedores';
import { rutasApp } from '../routes.config';

describe('Configuración de rutas (routes.config.jsx)', () => {
  test('define las rutas esperadas con elementos válidos', () => {
    expect(Array.isArray(rutasApp)).toBe(true);
    expect(rutasApp.map((r) => r.path)).toEqual([
      '/',
      '/entrenamiento/:id',
      '*',
    ]);

    rutasApp.forEach((ruta) => {
      expect(ruta.element).toBeTruthy();
    });
  });

  test('renderiza Home en la ruta raíz "/" y NotFound en una ruta inexistente', async () => {
    const { unmount } = renderConProveedores(
      <Suspense fallback={<div>Cargando vista...</div>}>
        <Routes>
          {rutasApp.map(({ path, element }) => (
            <Route key={path} path={path} element={element} />
          ))}
        </Routes>
      </Suspense>,
      { rutaInicial: '/' },
    );

    expect(
      await screen.findByRole('heading', { name: /planes de entrenamiento/i }),
    ).toBeInTheDocument();

    unmount();

    renderConProveedores(
      <Suspense fallback={<div>Cargando vista...</div>}>
        <Routes>
          {rutasApp.map(({ path, element }) => (
            <Route key={path} path={path} element={element} />
          ))}
        </Routes>
      </Suspense>,
      { rutaInicial: '/una-ruta-que-no-existe' },
    );

    expect(await screen.findByTestId('vista-not-found')).toBeInTheDocument();
  });
});
