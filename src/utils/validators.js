export const CATEGORIAS_ENTRENAMIENTO = ['Cardio', 'Fuerza', 'Flexibilidad'];
export const NIVELES_ENTRENAMIENTO = ['Principiante', 'Intermedio', 'Avanzado'];

const REGEX_TEXTO_SEGURO = /^[a-zA-Z0-9\s\-áéíóúÁÉÍÓÚñÑ]+$/;

const esTextoNoVacio = (valor) =>
  typeof valor === 'string' && valor.trim().length > 0;

const esNumeroPositivo = (valor) =>
  typeof valor === 'number' && Number.isFinite(valor) && valor > 0;

const esNumeroNoNegativo = (valor) =>
  typeof valor === 'number' && Number.isFinite(valor) && valor >= 0;

export const esEntrenamientoValido = (item) =>
  Boolean(
    item &&
      typeof item === 'object' &&
      esTextoNoVacio(item.id) &&
      esTextoNoVacio(item.titulo) &&
      esNumeroPositivo(item.duracion) &&
      esTextoNoVacio(item.categoria),
  );

export const esEjercicioValido = (ejercicio) =>
  Boolean(
    ejercicio &&
      typeof ejercicio === 'object' &&
      esTextoNoVacio(ejercicio.nombre) &&
      esTextoNoVacio(ejercicio.repeticiones),
  );

export const esDetalleValido = (detalle) =>
  Boolean(
    detalle &&
      typeof detalle === 'object' &&
      esNumeroNoNegativo(detalle.caloriasQuemadas) &&
      Array.isArray(detalle.ejercicios) &&
      detalle.ejercicios.every(esEjercicioValido),
  );

export const validarEntrenamientos = (lista) =>
  Array.isArray(lista) ? lista.filter(esEntrenamientoValido) : [];

const generarIdEjercicioFallback = (idx) => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `ej-${crypto.randomUUID()}`;
  }
  return `ej-${idx}-${Date.now()}`;
};

export const validarDetalleEntrenamiento = (detalle) => {
  if (!esDetalleValido(detalle)) {
    return { caloriasQuemadas: 0, ejercicios: [] };
  }

  return {
    caloriasQuemadas: detalle.caloriasQuemadas,
    ejercicios: detalle.ejercicios.map((ej, idx) => ({
      id:
        ej.id !== undefined && ej.id !== null && String(ej.id).trim() !== ''
          ? String(ej.id).trim()
          : generarIdEjercicioFallback(idx),
      nombre: ej.nombre.trim(),
      repeticiones: ej.repeticiones.trim(),
    })),
  };
};

export function validarFormularioEntrenamiento({
  titulo = '',
  duracion = '',
  categoria = '',
  caloriasQuemadas = '',
} = {}) {
  const errores = {};
  const tituloLimpio = titulo.trim();
  const categoriaLimpia = categoria.trim();

  if (!tituloLimpio) {
    errores.titulo = 'El título es obligatorio.';
  } else if (tituloLimpio.length < 3 || tituloLimpio.length > 60) {
    errores.titulo = 'El título debe tener entre 3 y 60 caracteres.';
  } else if (!REGEX_TEXTO_SEGURO.test(tituloLimpio)) {
    errores.titulo = 'El título contiene caracteres no permitidos.';
  }

  const duracionNum = Number(duracion);
  if (
    duracion === '' ||
    duracion === null ||
    !Number.isFinite(duracionNum) ||
    duracionNum < 5 ||
    duracionNum > 240
  ) {
    errores.duracion = 'La duración debe estar entre 5 y 240 minutos.';
  }

  if (!categoriaLimpia || !CATEGORIAS_ENTRENAMIENTO.includes(categoriaLimpia)) {
    errores.categoria = 'Selecciona una categoría válida.';
  }

  if (caloriasQuemadas !== '' && caloriasQuemadas !== null) {
    const caloriasNum = Number(caloriasQuemadas);
    if (!Number.isFinite(caloriasNum) || caloriasNum < 0 || caloriasNum > 3000) {
      errores.caloriasQuemadas = 'Las calorías deben ser un número entre 0 y 3000.';
    }
  }

  return errores;
}

export function calcularProgreso(completados, total) {
  if (!Number.isFinite(total) || total <= 0) return 0;
  const seguros = Math.min(Math.max(Number(completados) || 0, 0), total);
  return Math.round((seguros / total) * 100);
}

export function filtrarEntrenamientos(
  lista,
  { categoria = 'Todas', busqueda = '' } = {},
) {
  if (!Array.isArray(lista)) return [];

  const categoriaLimpia = typeof categoria === 'string' ? categoria.trim() : 'Todas';
  const texto = typeof busqueda === 'string' ? busqueda.trim().toLowerCase() : '';

  return lista.filter((item) => {
    const coincideCategoria =
      !categoriaLimpia ||
      categoriaLimpia === 'Todas' ||
      item.categoria === categoriaLimpia;

    const coincideTexto =
      !texto ||
      (typeof item.titulo === 'string' && item.titulo.toLowerCase().includes(texto)) ||
      (typeof item.categoria === 'string' &&
        item.categoria.toLowerCase().includes(texto));

    return coincideCategoria && coincideTexto;
  });
}
