import { memo } from 'react';
import { Link } from 'react-router-dom';
import KeywordChips from './KeywordChips';
import { formatDate } from '../lib/date';

const PREVIEW_LEN = 80;

// 보너스 2: React.memo → props 가 같으면 다시 그리지 않음
const SharingCard = memo(({ sharing, activeKeyword, onKeywordSelect }) => {
  const { id, book_title: bookTitle, keywords, impression, essay, author_name: authorName, created_at: createdAt } = sharing;
  const preview = impression.length > PREVIEW_LEN ? `${impression.slice(0, PREVIEW_LEN)}…` : impression;

  return (
    <article className="card">
      <div className="card-head">
        <span className="card-book">📖 {bookTitle}</span>
        {essay && <span className="badge">미니에세이</span>}
      </div>
      <h3 className="card-title">
        <Link to={`/sharings/${id}`}>{preview}</Link>
      </h3>
      <KeywordChips keywords={keywords} activeKeyword={activeKeyword} onSelect={onKeywordSelect} />
      <p className="card-meta">
        {authorName} · {formatDate(createdAt)}
      </p>
    </article>
  );
});

SharingCard.displayName = 'SharingCard';

export default SharingCard;
