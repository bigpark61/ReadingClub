// showCount 가 true 면 현재 글자 수를 실시간으로 표시
const TextArea = ({ id, label, error, value, showCount = false, minCount, rows = 4, ...rest }) => {
  const count = value.trim().length;
  return (
    <div className="field">
      {label && <label htmlFor={id} className="field-label">{label}</label>}
      <textarea
        id={id}
        rows={rows}
        value={value}
        className={`input textarea ${error ? 'is-invalid' : ''}`}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...rest}
      />
      {showCount && (
        <p className={`field-count ${minCount && count < minCount ? 'is-short' : ''}`}>
          {count}자{minCount ? ` / 최소 ${minCount}자` : ''}
        </p>
      )}
      {error && <p id={`${id}-error`} className="field-error">{error}</p>}
    </div>
  );
};

export default TextArea;
