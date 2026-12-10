import { Link } from 'react-router';

export default function MensajeError({ mensaje, onReintentar, mostrarInicio = true }) {
  return (
    <div
      role="alert"
      data-testid="mensaje-error"
      className="max-w-xl mx-auto my-10 p-6 bg-white border-l-4 border-color-primario rounded-r-xl shadow-md text-center"
    >
      <h3 className="text-xl font-bold text-color-oscuro mb-2">
        Ocurrió un inconveniente
      </h3>
      <p className="text-slate-600 mb-6">
        {mensaje || 'No pudimos cargar la información solicitada en este momento.'}
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        {onReintentar && (
          <button
            type="button"
            data-testid="btn-reintentar"
            onClick={onReintentar}
            className="btn-primario"
          >
            Reintentar
          </button>
        )}
        {mostrarInicio && (
          <Link 
            to="/" 
            data-testid="link-volver-inicio" 
            className="btn-secundario"
          >
            Volver a entrenamientos
          </Link>
        )}
      </div>
    </div>
  );
}
