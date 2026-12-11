import { describe, test, expect } from '@jest/globals';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router';
import { renderConProveedores } from '../../test-utils/renderConProveedores';
import EntrenamientoCard from '../EntrenamientoCard';

describe('Componente EntrenamientoCard', () => {
  const entrenamientoBase = {
    id: 'hiit-express',
    titulo: 'HIIT Express Matutino',
    categoria: 'Cardio',
    nivel: 'Intermedio',
    duracion: 25,
    descripcion: 'Intervalos de alta intensidad para activar el metabolismo.',
  };

  test('renderiza los datos principales de la tarjeta y la descripción cuando está presente', () => {
    renderConProveedores(
      <EntrenamientoCard entrenamiento={entrenamientoBase} />,
    );

    expect(
      screen.getByTestId('workout-card-hiit-express'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'HIIT Express Matutino' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Cardio')).toBeInTheDocument();
    expect(screen.getByText('Intermedio')).toBeInTheDocument();
    expect(screen.getByText('⏱️ 25 min')).toBeInTheDocument();
    expect(
      screen.getByText(
        'Intervalos de alta intensidad para activar el metabolismo.',
      ),
    ).toBeInTheDocument();
  });

  test('omite la descripción si no viene definida o está vacía', () => {
    renderConProveedores(
      <EntrenamientoCard
        entrenamiento={{
          ...entrenamientoBase,
          id: 'sin-desc',
          descripcion: '',
        }}
      />,
    );

    expect(
      screen.queryByText(
        'Intervalos de alta intensidad para activar el metabolismo.',
      ),
    ).not.toBeInTheDocument();
  });

  test('aplica estilos distintos según categoría y usa estilo neutro para categorías no listadas', () => {
    renderConProveedores(
      <EntrenamientoCard
        entrenamiento={{ ...entrenamientoBase, id: 'c-1', categoria: 'Cardio' }}
      />,
    );
    expect(screen.getByText('Cardio')).toHaveClass(
      'bg-rose-100',
      'text-rose-800',
    );

    renderConProveedores(
      <EntrenamientoCard
        entrenamiento={{ ...entrenamientoBase, id: 'c-2', categoria: 'Fuerza' }}
      />,
    );
    expect(screen.getByText('Fuerza')).toHaveClass(
      'bg-amber-100',
      'text-amber-800',
    );

    renderConProveedores(
      <EntrenamientoCard
        entrenamiento={{ ...entrenamientoBase, id: 'c-3', categoria: 'Flexibilidad' }}
      />,
    );
    expect(screen.getByText('Flexibilidad')).toHaveClass(
      'bg-emerald-100',
      'text-emerald-800',
    );

    renderConProveedores(
      <EntrenamientoCard
        entrenamiento={{ ...entrenamientoBase, id: 'c-4', categoria: 'Movilidad' }}
      />,
    );
    expect(screen.getByText('Movilidad')).toHaveClass(
      'bg-slate-100',
      'text-slate-800',
    );
  });

  test('enlaza a /entrenamiento/:id y navega a la ruta de detalle al hacer clic', async () => {
    const user = userEvent.setup();

    renderConProveedores(
      <Routes>
        <Route
          path="/"
          element={<EntrenamientoCard entrenamiento={entrenamientoBase} />}
        />
        <Route
          path="/entrenamiento/:id"
          element={<div data-testid="vista-detalle">Detalle cargado</div>}
        />
      </Routes>,
      { initialEntries: ['/'] },
    );

    const botonDetalle = screen.getByTestId('btn-ver-detalle-hiit-express');
    expect(botonDetalle).toHaveAttribute('href', '/entrenamiento/hiit-express');
    expect(botonDetalle).toHaveTextContent('Ver rutina');

    await user.click(botonDetalle);
    expect(await screen.findByTestId('vista-detalle')).toHaveTextContent('Detalle cargado');
  });
});
