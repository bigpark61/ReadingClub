import Button from './Button';

const ErrorState = ({ message, onRetry }) => (
  <div className="state state-error" role="alert">
    <p className="state-title">요청에 실패했습니다. 다시 시도하세요.</p>
    {message && <p className="state-desc">{message}</p>}
    {onRetry && <Button variant="secondary" onClick={onRetry}>다시 시도</Button>}
  </div>
);

export default ErrorState;
