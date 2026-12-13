import { useNavigate, useParams } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import SharingForm from '../components/SharingForm';
import StatusView from '../components/StatusView';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useSharingDetail } from '../hooks/useSharingDetail';
import { toDbValues, toFormValues } from '../lib/sharingMapper';
import { updateSharing } from '../lib/sharingsApi';

const SharingEditPage = () => {
  const { id } = useParams();
  const { data: sharing, status, error, reload } = useSharingDetail(id);
  const { user } = useAuth();
  const showToast = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (values) => {
    await updateSharing(id, toDbValues(values));
    showToast('수정되었습니다.');
    navigate(`/sharings/${id}`, { replace: true });
  };

  return (
    <div className="page page-narrow">
      <h1>독서나누기 수정</h1>
      <StatusView status={status} error={error} onRetry={reload} loadingMessage="기존 내용을 불러오는 중..." emptyMessage="해당 독서나누기를 찾을 수 없습니다.">
        {sharing &&
          (sharing.author_id === user?.id ? (
            // key: 다른 글로 이동하면 폼 상태를 새로 시작
            <SharingForm key={sharing.id} initialValues={toFormValues(sharing)} onSubmit={handleSubmit} submitLabel="수정 완료" onCancel={() => navigate(-1)} />
          ) : (
            <EmptyState message="본인이 쓴 글만 수정할 수 있습니다." />
          ))}
      </StatusView>
    </div>
  );
};

export default SharingEditPage;
