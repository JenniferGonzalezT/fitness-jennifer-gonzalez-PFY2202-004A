import { useEffect } from 'react';

export default function Toast({
  mensaje,
  onCerrar,
  duracionMs = 5000,
  testId = 'toast-notificacion',
}) {
  useEffect(() => {
    if (!mensaje || !onCerrar) return;

    const timer = setTimeout(() => {
      onCerrar();
    }, duracionMs);

    return () => clearTimeout(timer);
  }, [mensaje, onCerrar, duracionMs]);

  if (!mensaje) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid={testId}
      className="toast-exito"
    >
      <span>{mensaje}</span>
      <button
        type="button"
        data-testid="btn-cerrar-toast"
        onClick={onCerrar}
        aria-label="Cerrar notificación"
        className="text-rose-200 hover:text-white text-xs font-bold px-1.5 py-0.5 rounded transition-colors"
      >
        ✕
      </button>
    </div>
  );
}
