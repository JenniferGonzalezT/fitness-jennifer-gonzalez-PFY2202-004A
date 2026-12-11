import { describe, test, expect } from '@jest/globals';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderConProveedores } from './test-utils/renderConProveedores';
import App from './App';

describe('Componente App (Layout y Enrutamiento completo)', () => {
  test('renderiza Navbar, Footer y la vista Home en la ruta raíz "/"', async () => {
    renderConProveedores(<App />, { rutaInicial: '/' });

    expect(screen.getByRole('navigation')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', { name: /planes de entrenamiento/i }),
    ).toBeInTheDocument();
  });

  test('navega desde Home al detalle de un entrenamiento y vuelve al inicio', async () => {
    const user = userEvent.setup();

    renderConProveedores(<App />, { rutaInicial: '/' });

    const btnDetalle = await screen.findByTestId(
      'btn-ver-detalle-cardio-hiit',
    );
    await user.click(btnDetalle);

    expect(
      await screen.findByTestId('detalle-titulo'),
    ).toHaveTextContent('Cardio HIIT Explosivo');

    await user.click(screen.getByTestId('link-volver-listado'));

    expect(
      await screen.findByRole('heading', { name: /planes de entrenamiento/i }),
    ).toBeInTheDocument();
  });

  test('muestra la página 404 (NotFound) al ingresar a una ruta inexistente', async () => {
    renderConProveedores(<App />, { rutaInicial: '/ruta-inexistente' });

    expect(await screen.findByTestId('vista-not-found')).toBeInTheDocument();
    expect(screen.getByRole('navigation')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });
});
