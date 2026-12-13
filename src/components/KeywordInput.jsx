import { useState } from 'react';
import KeywordChips from './KeywordChips';
import { KEYWORD_COUNT, validateKeyword } from '../lib/validateSharing';

// Enter 또는 쉼표로 키워드 추가, 3개가 되면 입력창 비활성화
const KeywordInput = ({ id, keywords, onChange, error }) => {
  const [draft, setDraft] = useState('');
  const [localError, setLocalError] = useState('');
  const isFull = keywords.length >= KEYWORD_COUNT;

  const addKeyword = () => {
    const keyword = draft.trim().replace(/^#/, '');
    const message = validateKeyword(keyword, keywords);
    if (message) {
      setLocalError(message);
      return;
    }
    if (!keyword) return;
    onChange([...keywords, keyword]);
    setDraft('');
    setLocalError('');
  };

  const handleKeyDown = (e) => {
    if (e.nativeEvent.isComposing) return; // 한글 조합 중 Enter 중복 입력 방지
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addKeyword();
    } else if (e.key === 'Backspace' && !draft && keywords.length > 0) {
      onChange(keywords.slice(0, -1));
    }
  };

  const removeKeyword = (target) => onChange(keywords.filter((k) => k !== target));
  const shownError = localError || error;

  return (
    <div className="field">
      <label htmlFor={id} className="field-label">
        키워드 <span className="field-sub">({keywords.length}/{KEYWORD_COUNT})</span>
      </label>
      {keywords.length > 0 && <KeywordChips keywords={keywords} onRemove={removeKeyword} />}
      <input
        id={id}
        className={`input ${shownError ? 'is-invalid' : ''}`}
        value={draft}
        disabled={isFull}
        placeholder={isFull ? '키워드 3개를 모두 입력했습니다.' : '키워드 입력 후 Enter'}
        onChange={(e) => {
          setDraft(e.target.value);
          setLocalError('');
        }}
        onKeyDown={handleKeyDown}
        aria-invalid={Boolean(shownError)}
      />
      {shownError && <p className="field-error">{shownError}</p>}
    </div>
  );
};

export default KeywordInput;
