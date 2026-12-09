import { http, graphql, HttpResponse, delay } from 'msw';
import { entrenamientosIniciales, detallesIniciales, LATENCIA_MS } from './data';

// Estado en memoria editable durante la sesión (y reiniciable en pruebas)
let entrenamientosDB = [...entrenamientosIniciales];
let detallesDB = { ...detallesIniciales };

export function resetMockDB() {
  entrenamientosDB = [...entrenamientosIniciales];
  detallesDB = { ...detallesIniciales };
}

export const handlers = [
  // REST: Listar todos los entrenamientos
  http.get('*/api/entrenamientos', async () => {
    await delay(LATENCIA_MS.lista);
    return HttpResponse.json(entrenamientosDB);
  }),

  // REST: Registrar un nuevo entrenamiento
  http.post('*/api/entrenamientos', async ({ request }) => {
    await delay(LATENCIA_MS.crear);
    const body = await request.json();

    const id = crypto.randomUUID();

    const nuevoEntrenamiento = {
      id,
      titulo: body.titulo,
      duracion: Number(body.duracion),
      categoria: body.categoria,
      nivel: body.nivel || 'Principiante',
      descripcion:
        body.descripcion ||
        `Plan personalizado de ${body.categoria.toLowerCase()} de ${body.duracion} minutos.`,
    };

    entrenamientosDB = [nuevoEntrenamiento, ...entrenamientosDB];

    // Usa calorías y ejercicios enviados por el usuario o valores por defecto
    const ejercicios =
      Array.isArray(body.ejercicios) && body.ejercicios.length > 0
        ? body.ejercicios.map((ej) => ({
            id: crypto.randomUUID(),
            nombre: ej.nombre,
            repeticiones: ej.repeticiones,
          }))
        : [
            { id: crypto.randomUUID(), nombre: 'Calentamiento articular', repeticiones: '1 serie x 5 min' },
            { id: crypto.randomUUID(), nombre: `Bloque principal de ${body.categoria}`, repeticiones: '3 series x 12 reps' },
            { id: crypto.randomUUID(), nombre: 'Vuelta a la calma y estiramiento', repeticiones: '1 serie x 5 min' },
          ];

    // Crear detalle GraphQL
    detallesDB[id] = {
      id,
      caloriasQuemadas: body.caloriasQuemadas
        ? Number(body.caloriasQuemadas)
        : Math.round(Number(body.duracion) * 8),
      ejercicios,
    };

    return HttpResponse.json(nuevoEntrenamiento, { status: 201 });
  }),

  // GraphQL: Obtener detalles adicionales de un entrenamiento
  graphql.query('GetDetalleEntrenamiento', async ({ variables }) => {
    await delay(LATENCIA_MS.detalle);
    const { entrenamientoId } = variables;
    const detalle = detallesDB[entrenamientoId];

    if (!detalle) {
      return HttpResponse.json({
        errors: [{ message: 'No se encontraron detalles para este entrenamiento.' }],
      });
    }

    return HttpResponse.json({
      data: {
        detalleEntrenamiento: detalle,
      },
    });
  }),
];
