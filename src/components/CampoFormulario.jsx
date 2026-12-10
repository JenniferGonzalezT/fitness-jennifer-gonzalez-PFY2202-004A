export default function CampoFormulario({
  id,
  testId,
  label,
  error,
  errorTestId,
  esSelect = false,
  children,
}) {
  return (
    <div>
      <label
        htmlFor={id}
        data-testid={testId ? `label-${testId}` : undefined}
        className="label-form"
      >
        {label}
      </label>

      {esSelect ? (
        <div className="relative">
          {children}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-[10px] text-slate-500 mt-0.5"
          >
            ▼
          </span>
        </div>
      ) : (
        children
      )}

      {error && (
        <p data-testid={errorTestId} className="error-form">
          {error}
        </p>
      )}
    </div>
  );
}
