export default function ListaEjercicios({
  ejercicios,
  completadosIds,
  onAlternarEjercicio,
}) {
  if (!Array.isArray(ejercicios) || ejercicios.length === 0) {
    return (
      <div
        data-testid="sin-ejercicios"
        className="bg-white rounded-xl p-6 border border-rose-100 text-center text-slate-600"
      >
        Este entrenamiento aún no tiene ejercicios registrados.
      </div>
    );
  }

  return (
    <ul data-testid="lista-ejercicios" className="space-y-3">
      {ejercicios.map((ejercicio) => {
        const estaCompletado = completadosIds.includes(ejercicio.id);

        return (
          <li
            key={ejercicio.id}
            data-testid={`ejercicio-item-${ejercicio.id}`}
            className={`card-base flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${
              estaCompletado ? 'bg-rose-50/70 border-color-primario/40' : ''
            }`}
          >
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={estaCompletado}
                onChange={() => onAlternarEjercicio(ejercicio.id)}
                data-testid={`checkbox-ejercicio-${ejercicio.id}`}
                className="h-5 w-5 rounded border-rose-300 text-color-primario focus:ring-color-primario"
              />
              <span
                className={`font-semibold text-base ${
                  estaCompletado ? 'line-through text-slate-400' : 'text-color-oscuro'
                }`}
              >
                {ejercicio.nombre}
              </span>
            </label>

            <span className="badge-estado bg-rose-100 text-color-oscuro self-start sm:self-auto">
              {ejercicio.repeticiones}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
