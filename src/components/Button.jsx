// variant: 'primary' | 'secondary' | 'danger' | 'ghost'  /  isLoading: 진행 중 표시 + 비활성화
const Button = ({ variant = 'primary', size = 'md', isLoading = false, disabled, children, type = 'button', ...rest }) => (
  <button
    type={type}
    className={`btn btn-${variant} btn-${size}`}
    disabled={disabled || isLoading}
    aria-busy={isLoading}
    {...rest}
  >
    {isLoading && <span className="btn-spinner" aria-hidden="true" />}
    {children}
  </button>
);

export default Button;
