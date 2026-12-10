export default function ResumenProgresoEntrenamiento({
  categoria,
  titulo,
  descripcion,
  duracion,
  caloriasQuemadas,
  completadosCount,
  totalEjercicios,
  porcentajeProgreso,
}) {
  return (
    <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-rose-100 mb-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div>
          <span className="badge-estado bg-rose-100 text-color-primario mb-2">
            {categoria || 'Rutina'}
          </span>
          <h1
            data-testid="detalle-titulo"
            className="text-2xl sm:text-3xl font-extrabold text-color-oscuro"
          >
            {titulo || 'Detalle del entrenamiento'}
          </h1>
        </div>

        <div className="flex items-center gap-4 text-sm font-semibold">
          {duracion > 0 && (
            <span
              data-testid="detalle-duracion"
              className="px-3 py-1.5 rounded-lg bg-rose-50 text-color-oscuro"
            >
              ⏱️ {duracion} min
            </span>
          )}
          <span
            data-testid="detalle-calorias"
            className="px-3 py-1.5 rounded-lg bg-color-primario/10 text-color-primario"
          >
            🔥 {caloriasQuemadas} kcal
          </span>
        </div>
      </div>

      {descripcion && <p className="text-slate-600 mb-6">{descripcion}</p>}

      <div className="pt-4 border-t border-rose-100">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold mb-2">
          <span data-testid="texto-progreso">
            Progreso del entrenamiento: {completadosCount} de {totalEjercicios} ejercicios
          </span>
          <span data-testid="porcentaje-progreso" className="text-color-primario">
            {porcentajeProgreso}%
          </span>
        </div>
        <div className="w-full h-3 bg-rose-100 rounded-full overflow-hidden">
          <div
            data-testid="barra-progreso"
            style={{ width: `${porcentajeProgreso}%` }}
            className="h-full bg-color-primario transition-all duration-300"
          ></div>
        </div>
      </div>
    </div>
  );
}
