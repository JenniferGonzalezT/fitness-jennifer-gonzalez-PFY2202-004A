import {
  CATEGORIAS_ENTRENAMIENTO,
  NIVELES_ENTRENAMIENTO,
  calcularProgreso,
  esDetalleValido,
  esEjercicioValido,
  esEntrenamientoValido,
  filtrarEntrenamientos,
  validarDetalleEntrenamiento,
  validarEntrenamientos,
  validarFormularioEntrenamiento,
} from '../validators';

describe('validators.js', () => {
  describe('Constantes de dominio', () => {
    test('define las categorías y niveles permitidos en CherryFit', () => {
      // Verifica el catálogo oficial de categorías
      expect(CATEGORIAS_ENTRENAMIENTO).toEqual([
        'Cardio',
        'Fuerza',
        'Flexibilidad',
      ]);

      // Verifica el catálogo oficial de niveles
      expect(NIVELES_ENTRENAMIENTO).toEqual([
        'Principiante',
        'Intermedio',
        'Avanzado',
      ]);
    });
  });

  describe('esEntrenamientoValido', () => {
    test('retorna true para un objeto de entrenamiento completo y válido', () => {
      const entrenamiento = {
        id: 'cardio-hiit',
        titulo: 'Cardio HIIT Explosivo',
        duracion: 30,
        categoria: 'Cardio',
      };

      expect(esEntrenamientoValido(entrenamiento)).toBe(true);
    });

    test('retorna false cuando el valor no es un objeto o es null/undefined', () => {
      expect(esEntrenamientoValido(null)).toBe(false);
      expect(esEntrenamientoValido(undefined)).toBe(false);
      expect(esEntrenamientoValido('texto')).toBe(false);
      expect(esEntrenamientoValido(123)).toBe(false);
    });

    test('retorna false si falta id, título o categoría o solo contienen espacios', () => {
      expect(
        esEntrenamientoValido({
          id: '   ',
          titulo: 'Rutina',
          duracion: 20,
          categoria: 'Fuerza',
        }),
      ).toBe(false);

      expect(
        esEntrenamientoValido({
          id: '1',
          titulo: '',
          duracion: 20,
          categoria: 'Fuerza',
        }),
      ).toBe(false);

      expect(
        esEntrenamientoValido({
          id: '1',
          titulo: 'Rutina',
          duracion: 20,
          categoria: '  ',
        }),
      ).toBe(false);
    });

    test('retorna false si la duración es cero, negativa, no numérica o no finita', () => {
      expect(
        esEntrenamientoValido({
          id: '1',
          titulo: 'Rutina',
          duracion: 0,
          categoria: 'Fuerza',
        }),
      ).toBe(false);

      expect(
        esEntrenamientoValido({
          id: '1',
          titulo: 'Rutina',
          duracion: -15,
          categoria: 'Fuerza',
        }),
      ).toBe(false);

      expect(
        esEntrenamientoValido({
          id: '1',
          titulo: 'Rutina',
          duracion: '30',
          categoria: 'Fuerza',
        }),
      ).toBe(false);

      expect(
        esEntrenamientoValido({
          id: '1',
          titulo: 'Rutina',
          duracion: Infinity,
          categoria: 'Fuerza',
        }),
      ).toBe(false);
    });
  });

  describe('esEjercicioValido y esDetalleValido', () => {
    test('valida correctamente ejercicios individuales y rechaza datos inválidos', () => {
      expect(esEjercicioValido({ nombre: 'Sentadillas', repeticiones: '3 x 12' })).toBe(true);
      expect(esEjercicioValido(null)).toBe(false);
      expect(esEjercicioValido({ nombre: '   ', repeticiones: '3 x 12' })).toBe(false);
      expect(esEjercicioValido({ nombre: 'Sentadillas', repeticiones: '' })).toBe(false);
    });

    test('valida detalles con calorías >= 0 y lista de ejercicios válida', () => {
      // Calorías en 0 es un caso límite válido
      expect(
        esDetalleValido({
          caloriasQuemadas: 0,
          ejercicios: [],
        }),
      ).toBe(true);

      expect(
        esDetalleValido({
          caloriasQuemadas: 350,
          ejercicios: [{ nombre: 'Plancha', repeticiones: '3 x 40s' }],
        }),
      ).toBe(true);
    });

    test('rechaza detalles con calorías negativas, ejercicios no array o algún ejercicio inválido', () => {
      expect(esDetalleValido(null)).toBe(false);
      expect(
        esDetalleValido({ caloriasQuemadas: -10, ejercicios: [] }),
      ).toBe(false);
      expect(
        esDetalleValido({ caloriasQuemadas: 200, ejercicios: 'no-array' }),
      ).toBe(false);
      expect(
        esDetalleValido({
          caloriasQuemadas: 200,
          ejercicios: [{ nombre: '', repeticiones: '3 x 10' }],
        }),
      ).toBe(false);
    });
  });

  describe('validarEntrenamientos', () => {
    test('retorna un arreglo vacío si el argumento no es un arreglo', () => {
      expect(validarEntrenamientos(null)).toEqual([]);
      expect(validarEntrenamientos(undefined)).toEqual([]);
      expect(validarEntrenamientos({ id: '1' })).toEqual([]);
    });

    test('filtra los elementos inválidos y conserva solo los entrenamientos válidos', () => {
      const lista = [
        { id: '1', titulo: 'Cardio HIIT', duracion: 30, categoria: 'Cardio' },
        null,
        { id: '2', titulo: '', duracion: 30, categoria: 'Cardio' },
        { id: '3', titulo: 'Yoga Suave', duracion: 45, categoria: 'Flexibilidad' },
      ];

      const resultado = validarEntrenamientos(lista);
      expect(resultado).toHaveLength(2);
      expect(resultado.map((item) => item.id)).toEqual(['1', '3']);
    });
  });

  describe('validarDetalleEntrenamiento', () => {
    test('retorna estructura segura por defecto cuando el detalle no es válido', () => {
      expect(validarDetalleEntrenamiento(null)).toEqual({
        caloriasQuemadas: 0,
        ejercicios: [],
      });
      expect(validarDetalleEntrenamiento({ caloriasQuemadas: -5 })).toEqual({
        caloriasQuemadas: 0,
        ejercicios: [],
      });
    });

    test('normaliza textos, conserva IDs válidos y genera fallback único cuando falta o está vacío', () => {
      const detalleNormalizado = validarDetalleEntrenamiento({
        caloriasQuemadas: 280,
        ejercicios: [
          { nombre: '  Burpees  ', repeticiones: '  4 series x 12  ' },
          { id: '   ', nombre: '  Sentadillas  ', repeticiones: '  3 x 12  ' },
          { id: 42, nombre: '  Remo  ', repeticiones: '  3 x 15  ' },
          { id: '  ej-custom  ', nombre: '  Plancha  ', repeticiones: '  3 x 30s  ' },
        ],
      });

      expect(detalleNormalizado.caloriasQuemadas).toBe(280);
      expect(detalleNormalizado.ejercicios).toHaveLength(4);

      // Verifica que los ejercicios sin ID o con ID vacío reciban strings no vacíos distintos
      const idPrimero = detalleNormalizado.ejercicios[0].id;
      const idSegundo = detalleNormalizado.ejercicios[1].id;
      expect(typeof idPrimero).toBe('string');
      expect(idPrimero.length).toBeGreaterThan(0);
      expect(typeof idSegundo).toBe('string');
      expect(idSegundo.length).toBeGreaterThan(0);
      expect(idPrimero).not.toBe(idSegundo);

      expect(detalleNormalizado.ejercicios[0]).toMatchObject({
        nombre: 'Burpees',
        repeticiones: '4 series x 12',
      });
      expect(detalleNormalizado.ejercicios[1]).toMatchObject({
        nombre: 'Sentadillas',
        repeticiones: '3 x 12',
      });
      expect(detalleNormalizado.ejercicios[2]).toEqual({
        id: '42',
        nombre: 'Remo',
        repeticiones: '3 x 15',
      });
      expect(detalleNormalizado.ejercicios[3]).toEqual({
        id: 'ej-custom',
        nombre: 'Plancha',
        repeticiones: '3 x 30s',
      });
    });

    test('usa el fallback con índice y timestamp cuando crypto.randomUUID no está disponible', () => {
      const cryptoOriginal = globalThis.crypto;
      Object.defineProperty(globalThis, 'crypto', {
        value: undefined,
        configurable: true,
        writable: true,
      });

      try {
        const resultado = validarDetalleEntrenamiento({
          caloriasQuemadas: 150,
          ejercicios: [
            { nombre: 'Sentadillas', repeticiones: '3 x 12' },
          ],
        });

        expect(resultado.ejercicios).toHaveLength(1);
        expect(resultado.ejercicios[0].id).toMatch(/^ej-0-\d+$/);
      } finally {
        Object.defineProperty(globalThis, 'crypto', {
          value: cryptoOriginal,
          configurable: true,
          writable: true,
        });
      }
    });
  });

  describe('validarFormularioEntrenamiento', () => {
    test('retorna errores cuando todos los campos obligatorios están vacíos o se omite el argumento', () => {
      // Invocar sin argumentos evalúa el valor por defecto del parámetro
      const erroresSinArgs = validarFormularioEntrenamiento();
      expect(erroresSinArgs.titulo).toBe('El título es obligatorio.');
      expect(erroresSinArgs.duracion).toBe('La duración debe estar entre 5 y 240 minutos.');
      expect(erroresSinArgs.categoria).toBe('Selecciona una categoría válida.');
      expect(erroresSinArgs.caloriasQuemadas).toBeUndefined();
    });

    test('valida longitud mínima y máxima del título (3 a 60 caracteres)', () => {
      expect(
        validarFormularioEntrenamiento({
          titulo: 'Ab',
          duracion: '20',
          categoria: 'Cardio',
        }).titulo,
      ).toBe('El título debe tener entre 3 y 60 caracteres.');

      expect(
        validarFormularioEntrenamiento({
          titulo: 'A'.repeat(61),
          duracion: '20',
          categoria: 'Cardio',
        }).titulo,
      ).toBe('El título debe tener entre 3 y 60 caracteres.');
    });

    test('rechaza títulos con caracteres especiales no permitidos por REGEX_TEXTO_SEGURO', () => {
      const errores = validarFormularioEntrenamiento({
        titulo: 'Rutina @#$!',
        duracion: '30',
        categoria: 'Cardio',
      });

      expect(errores.titulo).toBe('El título contiene caracteres no permitidos.');
    });

    test('valida los límites inferior y superior y valores nulos/no numéricos de duración', () => {
      expect(
        validarFormularioEntrenamiento({
          titulo: 'Rutina Corta',
          duracion: '4',
          categoria: 'Cardio',
        }).duracion,
      ).toBe('La duración debe estar entre 5 y 240 minutos.');

      expect(
        validarFormularioEntrenamiento({
          titulo: 'Rutina Larga',
          duracion: '241',
          categoria: 'Cardio',
        }).duracion,
      ).toBe('La duración debe estar entre 5 y 240 minutos.');

      expect(
        validarFormularioEntrenamiento({
          titulo: 'Rutina Nula',
          duracion: null,
          categoria: 'Cardio',
        }).duracion,
      ).toBe('La duración debe estar entre 5 y 240 minutos.');

      expect(
        validarFormularioEntrenamiento({
          titulo: 'Rutina Texto',
          duracion: 'abc',
          categoria: 'Cardio',
        }).duracion,
      ).toBe('La duración debe estar entre 5 y 240 minutos.');

      // Límites exactos permitidos (5 y 240)
      expect(
        validarFormularioEntrenamiento({
          titulo: 'Rutina Mínima',
          duracion: '5',
          categoria: 'Cardio',
        }).duracion,
      ).toBeUndefined();

      expect(
        validarFormularioEntrenamiento({
          titulo: 'Rutina Máxima',
          duracion: '240',
          categoria: 'Cardio',
        }).duracion,
      ).toBeUndefined();
    });

    test('valida las calorías opcionales y acepta datos válidos con espacios o tildes', () => {
      expect(
        validarFormularioEntrenamiento({
          titulo: 'Rutina Válida',
          duracion: '30',
          categoria: 'Fuerza',
          caloriasQuemadas: '-1',
        }).caloriasQuemadas,
      ).toBe('Las calorías deben ser un número entre 0 y 3000.');

      expect(
        validarFormularioEntrenamiento({
          titulo: 'Rutina Válida',
          duracion: '30',
          categoria: 'Fuerza',
          caloriasQuemadas: '3001',
        }).caloriasQuemadas,
      ).toBe('Las calorías deben ser un número entre 0 y 3000.');

      expect(
        validarFormularioEntrenamiento({
          titulo: 'Rutina Válida',
          duracion: '30',
          categoria: 'Fuerza',
          caloriasQuemadas: 'no-num',
        }).caloriasQuemadas,
      ).toBe('Las calorías deben ser un número entre 0 y 3000.');

      // Calorías null se ignoran como opcionales y categoría con espacios se recorta
      expect(
        validarFormularioEntrenamiento({
          titulo: 'Entrenamiento Funcional - Día 1',
          duracion: '45',
          categoria: '  Fuerza  ',
          caloriasQuemadas: null,
        }),
      ).toEqual({});

      expect(
        validarFormularioEntrenamiento({
          titulo: 'Entrenamiento Funcional - Día 1',
          duracion: '45',
          categoria: 'Fuerza',
          caloriasQuemadas: '420',
        }),
      ).toEqual({});
    });
  });

  describe('calcularProgreso', () => {
    test('retorna 0 si el total es cero, negativo o no finito', () => {
      expect(calcularProgreso(2, 0)).toBe(0);
      expect(calcularProgreso(2, -5)).toBe(0);
      expect(calcularProgreso(2, NaN)).toBe(0);
    });

    test('calcula el porcentaje redondeado y recorta valores fuera de [0, total]', () => {
      expect(calcularProgreso(1, 3)).toBe(33);
      expect(calcularProgreso(-3, 4)).toBe(0);
      expect(calcularProgreso(10, 4)).toBe(100);
      expect(calcularProgreso(undefined, 4)).toBe(0);
    });
  });

  describe('filtrarEntrenamientos', () => {
    const planes = [
      { id: '1', titulo: 'Cardio HIIT', categoria: 'Cardio' },
      { id: '2', titulo: 'Fuerza Básica', categoria: 'Fuerza' },
      { id: '3', titulo: 'Estiramiento Total', categoria: 'Flexibilidad' },
    ];

    test('retorna arreglo vacío si lista no es un arreglo', () => {
      expect(filtrarEntrenamientos(null)).toEqual([]);
      expect(filtrarEntrenamientos(undefined, { categoria: 'Cardio' })).toEqual([]);
    });

    test('filtra por categoría cuando se indica una categoría específica', () => {
      expect(filtrarEntrenamientos(planes, { categoria: 'Fuerza' })).toEqual([
        { id: '2', titulo: 'Fuerza Básica', categoria: 'Fuerza' },
      ]);
      expect(filtrarEntrenamientos(planes, { categoria: '' })).toHaveLength(3);
    });

    test('filtra por texto de búsqueda en título o categoría sin distinguir mayúsculas', () => {
      expect(filtrarEntrenamientos(planes, { busqueda: 'hiit' })).toEqual([
        { id: '1', titulo: 'Cardio HIIT', categoria: 'Cardio' },
      ]);

      expect(filtrarEntrenamientos(planes, { busqueda: 'flexibilidad' })).toEqual([
        { id: '3', titulo: 'Estiramiento Total', categoria: 'Flexibilidad' },
      ]);
    });

    test('combina categoría y texto de búsqueda y maneja valores no string de forma segura', () => {
      const conCamposIncompletos = [
        ...planes,
        { id: '4', titulo: null, categoria: undefined },
      ];

      expect(
        filtrarEntrenamientos(conCamposIncompletos, {
          categoria: 'Cardio',
          busqueda: 'básica',
        }),
      ).toEqual([]);

      expect(
        filtrarEntrenamientos(conCamposIncompletos, {
          categoria: 123,
          busqueda: null,
        }),
      ).toHaveLength(4);
    });
  });
});
