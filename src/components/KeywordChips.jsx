// onSelect 가 있으면 클릭 가능한 필터 칩, onRemove 가 있으면 삭제 버튼이 붙은 칩
const KeywordChips = ({ keywords, activeKeyword, onSelect, onRemove }) => (
  <ul className="chips">
    {keywords.map((keyword) => {
      const isActive = keyword === activeKeyword;
      return (
        <li key={keyword}>
          {onSelect ? (
            <button
              type="button"
              className={`chip chip-button ${isActive ? 'is-active' : ''}`}
              aria-pressed={isActive}
              onClick={(e) => {
                e.preventDefault(); // 카드 링크 안에서 눌러도 상세로 이동하지 않게
                e.stopPropagation();
                onSelect(isActive ? '' : keyword);
              }}
            >
              #{keyword}
            </button>
          ) : (
            <span className="chip">
              #{keyword}
              {onRemove && (
                <button type="button" className="chip-remove" aria-label={`${keyword} 삭제`} onClick={() => onRemove(keyword)}>
                  ×
                </button>
              )}
            </span>
          )}
        </li>
      );
    })}
  </ul>
);

export default KeywordChips;
