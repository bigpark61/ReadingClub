import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Button from '../components/Button';
import KeywordChips from '../components/KeywordChips';
import ShareButton from '../components/ShareButton';
import StatusView from '../components/StatusView';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useSharingDetail } from '../hooks/useSharingDetail';
import { formatDate, formatMonth } from '../lib/date';
import { deleteSharing } from '../lib/sharingsApi';

const SharingDetailPage = () => {
  const { id } = useParams();
  const { data: sharing, status, error, reload } = useSharingDetail(id);
  const { user } = useAuth();
  const showToast = useToast();
  const navigate = useNavigate();

  // 삭제는 두 단계: [삭제] → [정말 삭제] (상태에 따라 버튼 영역이 바뀜)
  const [isConfirming, setIsConfirming] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const isOwner = Boolean(user && sharing && user.id === sharing.author_id);

  const handleDelete = async () => {
    setIsDeleting(true);
    setDeleteError('');
    try {
      await deleteSharing(sharing.id);
      showToast('삭제되었습니다.');
      navigate(`/sharings?month=${sharing.month}`, { replace: true });
    } catch (err) {
      setDeleteError(err.message);
      setIsDeleting(false);
    }
  };

  return (
    <div className="page page-narrow">
      <Link to="/sharings" className="text-link">← 목록으로</Link>

      <StatusView status={status} error={error} onRetry={reload} loadingMessage="독서나누기를 불러오는 중..." emptyMessage="해당 독서나누기를 찾을 수 없습니다.">
        {sharing && (
          <article className="detail">
            <p className="detail-month">{formatMonth(sharing.month)} 독서나누기</p>
            <h1 className="detail-book">📖 {sharing.book_title}</h1>
            <p className="card-meta">
              {sharing.author_name} · {formatDate(sharing.created_at)}
              {sharing.updated_at !== sharing.created_at && ' (수정됨)'}
            </p>

            <KeywordChips keywords={sharing.keywords} />

            <section className="detail-section">
              <h2>느낀점</h2>
              <p className="detail-text">{sharing.impression}</p>
            </section>
            <section className="detail-section detail-question">
              <h2>나누고 싶은 질문</h2>
              <p className="detail-text">{sharing.question}</p>
            </section>
            {sharing.essay && (
              <section className="detail-section">
                <h2>미니에세이</h2>
                <p className="detail-text essay">{sharing.essay}</p>
              </section>
            )}

            {deleteError && <div className="form-alert" role="alert">삭제에 실패했습니다: {deleteError}</div>}

            <div className="detail-actions">
              <ShareButton title={`${sharing.book_title} 독서나누기`} text={sharing.keywords.map((k) => `#${k}`).join(' ')} />
              {isOwner && !isConfirming && (
                <>
                  <Link to={`/sharings/${sharing.id}/edit`} className="btn btn-secondary btn-md">수정</Link>
                  <Button variant="danger" onClick={() => setIsConfirming(true)}>삭제</Button>
                </>
              )}
              {isOwner && isConfirming && (
                <div className="confirm-box">
                  <span>정말 삭제할까요?</span>
                  <Button variant="ghost" size="sm" onClick={() => setIsConfirming(false)} disabled={isDeleting}>취소</Button>
                  <Button variant="danger" size="sm" onClick={handleDelete} isLoading={isDeleting}>
                    {isDeleting ? '삭제 중...' : '삭제'}
                  </Button>
                </div>
              )}
            </div>
          </article>
        )}
      </StatusView>
    </div>
  );
};

export default SharingDetailPage;
