const Toast = ({ message, type = 'success' }) => (
  <div className={`toast toast-${type}`} role="status" aria-live="polite">
    {message}
  </div>
);

export default Toast;
