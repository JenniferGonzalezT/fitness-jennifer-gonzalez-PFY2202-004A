import { describe, test, expect } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import Spinner from '../Spinner';

describe('Componente Spinner', () => {
  test('renderiza el mensaje por defecto cuando no se pasa la prop mensaje', () => {
    render(<Spinner />);

    const spinner = screen.getByTestId('spinner-carga');
    expect(spinner).toBeInTheDocument();
    expect(spinner).toHaveRole('status');
    expect(spinner).toHaveAttribute('aria-live', 'polite');
    expect(spinner).toHaveTextContent('Cargando información...');
  });

  test('renderiza el mensaje personalizado cuando se envía la prop mensaje', () => {
    render(<Spinner mensaje="Cargando rutinas..." />);

    expect(screen.getByTestId('spinner-carga')).toHaveTextContent(
      'Cargando rutinas...',
    );
  });
});
