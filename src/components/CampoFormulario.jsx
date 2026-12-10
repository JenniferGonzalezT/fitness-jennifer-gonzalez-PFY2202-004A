export default function CampoFormulario({
  id,
  testId,
  label,
  error,
  errorTestId,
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
      {children}
      {error && (
        <p data-testid={errorTestId} className="error-form">
          {error}
        </p>
      )}
    </div>
  );
}
