import { formatMonth, shiftMonth } from '../lib/date';

// 이전 달 / 다음 달 버튼으로 month('YYYY-MM') 변경
const MonthPicker = ({ month, onChange, maxMonth }) => {
  const next = shiftMonth(month, 1);
  const isNextDisabled = Boolean(maxMonth) && next > maxMonth;
  return (
    <div className="month-picker">
      <button type="button" className="month-btn" aria-label="이전 달" onClick={() => onChange(shiftMonth(month, -1))}>
        ‹
      </button>
      <strong className="month-label">{formatMonth(month)}</strong>
      <button type="button" className="month-btn" aria-label="다음 달" disabled={isNextDisabled} onClick={() => onChange(next)}>
        ›
      </button>
    </div>
  );
};

export default MonthPicker;
