export const LATENCIA_MS = {
  lista: 300,
  crear: 250,
  detalle: 300,
};

export const entrenamientosIniciales = [
  {
    id: 'cardio-hiit',
    titulo: 'Cardio HIIT Explosivo',
    duracion: 30,
    categoria: 'Cardio',
    nivel: 'Intermedio',
    descripcion: 'Intervalos de alta intensidad para mejorar resistencia cardiovascular.',
  },
  {
    id: 'fuerza-superior',
    titulo: 'Fuerza Tren Superior',
    duracion: 45,
    categoria: 'Fuerza',
    nivel: 'Avanzado',
    descripcion: 'Rutina enfocada en espalda, pecho, hombros y brazos con sobrecarga progresiva.',
  },
  {
    id: 'movilidad-core',
    titulo: 'Movilidad y Core',
    duracion: 25,
    categoria: 'Flexibilidad',
    nivel: 'Principiante',
    descripcion: 'Trabajo de estabilidad abdominal y estiramientos dinámicos para recuperación.',
  },
  {
    id: 'fuerza-piernas',
    titulo: 'Potencia de Piernas',
    duracion: 40,
    categoria: 'Fuerza',
    nivel: 'Intermedio',
    descripcion: 'Entrenamiento completo de tren inferior orientado a fuerza y equilibrio.',
  },
];

export const detallesIniciales = {
  'cardio-hiit': {
    id: 'cardio-hiit',
    caloriasQuemadas: 380,
    ejercicios: [
      { id: 'ej-1', nombre: 'Jumping Jacks', repeticiones: '3 series x 45 seg' },
      { id: 'ej-2', nombre: 'Burpees', repeticiones: '4 series x 12 reps' },
      { id: 'ej-3', nombre: 'Mountain Climbers', repeticiones: '3 series x 40 seg' },
    ],
  },
  'fuerza-superior': {
    id: 'fuerza-superior',
    caloriasQuemadas: 320,
    ejercicios: [
      { id: 'ej-4', nombre: 'Flexiones de brazos', repeticiones: '4 series x 15 reps' },
      { id: 'ej-5', nombre: 'Remo con mancuernas', repeticiones: '4 series x 12 reps' },
      { id: 'ej-6', nombre: 'Press de hombros', repeticiones: '3 series x 10 reps' },
    ],
  },
  'movilidad-core': {
    id: 'movilidad-core',
    caloriasQuemadas: 190,
    ejercicios: [
      { id: 'ej-7', nombre: 'Plancha frontal', repeticiones: '3 series x 45 seg' },
      { id: 'ej-8', nombre: 'Puente de glúteos', repeticiones: '3 series x 15 reps' },
      { id: 'ej-9', nombre: 'Estiramiento gato-camello', repeticiones: '2 series x 12 reps' },
    ],
  },
  'fuerza-piernas': {
    id: 'fuerza-piernas',
    caloriasQuemadas: 410,
    ejercicios: [
      { id: 'ej-10', nombre: 'Sentadillas', repeticiones: '4 series x 15 reps' },
      { id: 'ej-11', nombre: 'Estocadas alternas', repeticiones: '3 series x 12 por pierna' },
      { id: 'ej-12', nombre: 'Elevación de talones', repeticiones: '3 series x 20 reps' },
    ],
  },
};
