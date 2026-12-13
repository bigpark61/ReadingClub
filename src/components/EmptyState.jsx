const EmptyState = ({ message = '표시할 데이터가 없습니다.', children }) => (
  <div className="state state-empty">
    <p className="state-title">{message}</p>
    {children}
  </div>
);

export default EmptyState;
