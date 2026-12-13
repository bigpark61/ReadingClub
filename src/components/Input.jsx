// label, error 를 받아 입력칸 + 에러 메시지를 함께 표시 (controlled input)
const Input = ({ id, label, error, hint, ...rest }) => (
  <div className="field">
    {label && <label htmlFor={id} className="field-label">{label}</label>}
    <input
      id={id}
      className={`input ${error ? 'is-invalid' : ''}`}
      aria-invalid={Boolean(error)}
      aria-describedby={error ? `${id}-error` : undefined}
      {...rest}
    />
    {hint && !error && <p className="field-hint">{hint}</p>}
    {error && <p id={`${id}-error`} className="field-error">{error}</p>}
  </div>
);

export default Input;
