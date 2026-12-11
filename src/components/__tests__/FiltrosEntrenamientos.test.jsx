import { useState } from 'react';
import { describe, test, expect, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FiltrosEntrenamientos from '../FiltrosEntrenamientos';

describe('Componente FiltrosEntrenamientos', () => {
  const categorias = ['Todas', 'Cardio', 'Fuerza', 'Flexibilidad'];

  test('renderiza la barra de filtros, las categorías y el input de búsqueda', () => {
    render(
      <FiltrosEntrenamientos
        categorias={categorias}
        categoriaActiva="Todas"
        onSeleccionarCategoria={jest.fn()}
        busqueda=""
        onCambiarBusqueda={jest.fn()}
      />,
    );

    expect(screen.getByTestId('barra-filtros')).toBeInTheDocument();
    expect(
      screen.getByRole('group', { name: /filtrar por categoría/i }),
    ).toBeInTheDocument();

    categorias.forEach((cat) => {
      expect(screen.getByTestId(`filtro-categoria-${cat}`)).toBeInTheDocument();
    });

    const inputBusqueda = screen.getByLabelText(/buscar entrenamiento/i);
    expect(inputBusqueda).toBeInTheDocument();
    expect(inputBusqueda).toHaveAttribute(
      'placeholder',
      'Buscar por nombre...',
    );
  });

  test('marca aria-pressed="true" solo en la categoría activa y aplica su clase activa', () => {
    render(
      <FiltrosEntrenamientos
        categorias={categorias}
        categoriaActiva="Fuerza"
        onSeleccionarCategoria={jest.fn()}
        busqueda=""
        onCambiarBusqueda={jest.fn()}
      />,
    );

    const btnFuerza = screen.getByTestId('filtro-categoria-Fuerza');
    const btnCardio = screen.getByTestId('filtro-categoria-Cardio');

    expect(btnFuerza).toHaveAttribute('aria-pressed', 'true');
    expect(btnFuerza).toHaveClass('btn-primario');

    expect(btnCardio).toHaveAttribute('aria-pressed', 'false');
    expect(btnCardio).not.toHaveClass('btn-primario');
  });

  test('ejecuta onSeleccionarCategoria al hacer clic en un botón de categoría', async () => {
    const user = userEvent.setup();
    const onSeleccionarCategoria = jest.fn();

    render(
      <FiltrosEntrenamientos
        categorias={categorias}
        categoriaActiva="Todas"
        onSeleccionarCategoria={onSeleccionarCategoria}
        busqueda=""
        onCambiarBusqueda={jest.fn()}
      />,
    );

    await user.click(screen.getByTestId('filtro-categoria-Cardio'));
    expect(onSeleccionarCategoria).toHaveBeenCalledTimes(1);
    expect(onSeleccionarCategoria).toHaveBeenCalledWith('Cardio');
  });

  test('refleja el valor actual de búsqueda y ejecuta onCambiarBusqueda al escribir', async () => {
    const user = userEvent.setup();
    const onCambiarBusqueda = jest.fn();

    function WrapperConEstado({ valorInicial }) {
      const [texto, setTexto] = useState(valorInicial);
      return (
        <FiltrosEntrenamientos
          categorias={categorias}
          categoriaActiva="Todas"
          onSeleccionarCategoria={jest.fn()}
          busqueda={texto}
          onCambiarBusqueda={(nuevoValor) => {
            setTexto(nuevoValor);
            onCambiarBusqueda(nuevoValor);
          }}
        />
      );
    }

    render(<WrapperConEstado valorInicial="HIIT" />);

    const inputBusqueda = screen.getByTestId('input-buscar-entrenamiento');
    expect(inputBusqueda).toHaveValue('HIIT');

    await user.type(inputBusqueda, ' Cardio');
    expect(inputBusqueda).toHaveValue('HIIT Cardio');
    expect(onCambiarBusqueda).toHaveBeenCalledTimes(7);
    expect(onCambiarBusqueda).toHaveBeenNthCalledWith(1, 'HIIT ');
    expect(onCambiarBusqueda).toHaveBeenLastCalledWith('HIIT Cardio');
  });
});
