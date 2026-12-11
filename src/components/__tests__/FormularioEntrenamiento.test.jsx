import { describe, test, expect, jest } from '@jest/globals';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { server } from '../../mocks/server';
import FormularioEntrenamiento from '../FormularioEntrenamiento';

describe('Componente FormularioEntrenamiento', () => {
  test('renderiza todos los campos del formulario, opciones de categoría/nivel y botón de envío', () => {
    render(<FormularioEntrenamiento onEntrenamientoCreado={jest.fn()} />);

    expect(screen.getByTestId('form-nuevo-entrenamiento')).toBeInTheDocument();
    expect(screen.getByTestId('input-titulo')).toBeInTheDocument();
    expect(screen.getByTestId('input-duracion')).toBeInTheDocument();
    expect(screen.getByTestId('select-categoria')).toHaveValue('Cardio');
    expect(screen.getByTestId('select-nivel')).toHaveValue('Principiante');
    expect(screen.getByTestId('input-calorias')).toBeInTheDocument();
    expect(screen.getByTestId('input-descripcion')).toBeInTheDocument();
    expect(screen.getByTestId('btn-guardar-entrenamiento')).toHaveTextContent('Agregar entrenamiento');
  });

  test('muestra errores de validación y no envía petición si los campos son inválidos', async () => {
    const user = userEvent.setup();
    const onEntrenamientoCreado = jest.fn();
    let llamadasPost = 0;

    server.use(
      http.post('*/api/entrenamientos', () => {
        llamadasPost += 1;
        return HttpResponse.json({ id: 'no-deberia' }, { status: 201 });
      }),
    );

    render(
      <FormularioEntrenamiento onEntrenamientoCreado={onEntrenamientoCreado} />,
    );

    // Intenta enviar vacío: título y duración fallan
    await user.click(screen.getByTestId('btn-guardar-entrenamiento'));

    expect(screen.getByTestId('error-titulo')).toHaveTextContent(/el título es obligatorio/i);
    expect(screen.getByTestId('error-duracion')).toHaveTextContent(/entre 5 y 240 minutos/i);
    expect(llamadasPost).toBe(0);
    expect(onEntrenamientoCreado).not.toHaveBeenCalled();

    // Ingresa calorías fuera de rango para comprobar validación opcional
    await user.type(screen.getByTestId('input-titulo'), 'Rutina Prueba');
    await user.type(screen.getByTestId('input-duracion'), '30');
    await user.type(screen.getByTestId('input-calorias'), '5000');
    await user.click(screen.getByTestId('btn-guardar-entrenamiento'));

    expect(screen.getByTestId('error-calorias')).toHaveTextContent(/entre 0 y 3000/i);
    expect(llamadasPost).toBe(0);
  });

  test('envía un nuevo entrenamiento válido vía POST, limpia los campos y ejecuta onEntrenamientoCreado', async () => {
    const user = userEvent.setup();
    const onEntrenamientoCreado = jest.fn();
    let payloadRecibido = null;

    server.use(
      http.post('*/api/entrenamientos', async ({ request }) => {
        payloadRecibido = await request.json();
        return HttpResponse.json(
          {
            id: 'nuevo-plan-1',
            ...payloadRecibido,
          },
          { status: 201 },
        );
      }),
    );

    render(
      <FormularioEntrenamiento onEntrenamientoCreado={onEntrenamientoCreado} />,
    );

    await user.type(screen.getByTestId('input-titulo'), '  Full Body Express  ');
    await user.type(screen.getByTestId('input-duracion'), '35');
    await user.selectOptions(screen.getByTestId('select-categoria'), 'Fuerza');
    await user.selectOptions(screen.getByTestId('select-nivel'), 'Intermedio');
    await user.type(screen.getByTestId('input-calorias'), '290');
    await user.type(screen.getByTestId('input-descripcion'), '  Circuito rápido de cuerpo completo  ');

    // Agrega un ejercicio personalizado desde SelectorEjercicios
    await user.type(screen.getByTestId('input-nombre-ejercicio'), 'Sentadilla búlgara');
    await user.type(screen.getByTestId('input-reps-ejercicio'), '3 series x 10 reps');
    await user.click(screen.getByTestId('btn-agregar-ejercicio'));

    await user.click(screen.getByTestId('btn-guardar-entrenamiento'));

    await waitFor(() => {
      expect(onEntrenamientoCreado).toHaveBeenCalledTimes(1);
    });

    expect(payloadRecibido).toEqual({
      titulo: 'Full Body Express',
      duracion: 35,
      categoria: 'Fuerza',
      nivel: 'Intermedio',
      caloriasQuemadas: 290,
      descripcion: 'Circuito rápido de cuerpo completo',
      ejercicios: [
        {
          nombre: 'Sentadilla búlgara',
          repeticiones: '3 series x 10 reps',
        },
      ],
    });

    expect(onEntrenamientoCreado).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'nuevo-plan-1',
        titulo: 'Full Body Express',
      }),
    );

    // Verifica que el formulario se haya reiniciado tras guardar
    expect(screen.getByTestId('input-titulo')).toHaveValue('');
    expect(screen.getByTestId('input-duracion')).toHaveValue(null);
    expect(screen.getByTestId('select-categoria')).toHaveValue('Cardio');
    expect(screen.getByTestId('select-nivel')).toHaveValue('Principiante');
    expect(screen.getByTestId('input-calorias')).toHaveValue(null);
    expect(screen.getByTestId('input-descripcion')).toHaveValue('');
    expect(screen.queryByTestId('lista-ejercicios-borrador')).not.toBeInTheDocument();
  });

  test('funciona sin pasar prop onEntrenamientoCreado y omite campos opcionales vacíos', async () => {
    const user = userEvent.setup();
    let payloadRecibido = null;

    server.use(
      http.post('*/api/entrenamientos', async ({ request }) => {
        payloadRecibido = await request.json();
        return HttpResponse.json(
          { id: 'plan-sin-callback', ...payloadRecibido },
          { status: 201 },
        );
      }),
    );

    render(<FormularioEntrenamiento />);

    await user.type(screen.getByTestId('input-titulo'), 'Yoga Suave');
    await user.type(screen.getByTestId('input-duracion'), '20');
    await user.selectOptions(screen.getByTestId('select-categoria'), 'Flexibilidad');
    await user.click(screen.getByTestId('btn-guardar-entrenamiento'));

    await waitFor(() => {
      expect(payloadRecibido).not.toBeNull();
    });

    expect(payloadRecibido).toEqual({
      titulo: 'Yoga Suave',
      duracion: 20,
      categoria: 'Flexibilidad',
      nivel: 'Principiante',
      caloriasQuemadas: undefined,
      descripcion: '',
      ejercicios: undefined,
    });
  });

  test('muestra alerta de error si el servidor responde con fallo (HTTP 500) y permite reintentar', async () => {
    const user = userEvent.setup();
    let intento = 0;

    server.use(
      http.post('*/api/entrenamientos', () => {
        intento += 1;
        if (intento === 1) {
          return HttpResponse.json(
            { message: 'Error interno' },
            { status: 500 },
          );
        }
        return HttpResponse.json(
          { id: 'recuperado-1', titulo: 'Rutina Recuperada' },
          { status: 201 },
        );
      }),
    );

    const onEntrenamientoCreado = jest.fn();
    render(
      <FormularioEntrenamiento onEntrenamientoCreado={onEntrenamientoCreado} />,
    );

    await user.type(screen.getByTestId('input-titulo'), 'Rutina Recuperada');
    await user.type(screen.getByTestId('input-duracion'), '25');
    await user.click(screen.getByTestId('btn-guardar-entrenamiento'));

    const alertaError = await screen.findByTestId('error-formulario');
    expect(alertaError).toHaveRole('alert');
    expect(alertaError).toHaveTextContent(/no se pudo registrar el entrenamiento en este momento/i);
    expect(onEntrenamientoCreado).not.toHaveBeenCalled();

    // Reintenta envío y verifica que limpia el error anterior
    await user.click(screen.getByTestId('btn-guardar-entrenamiento'));

    await waitFor(() => {
      expect(onEntrenamientoCreado).toHaveBeenCalledTimes(1);
    });
    expect(
      screen.queryByTestId('error-formulario'),
    ).not.toBeInTheDocument();
  });
});
