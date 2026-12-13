import { useNavigate } from 'react-router-dom';
import SharingForm from '../components/SharingForm';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { toDbValues } from '../lib/sharingMapper';
import { createSharing } from '../lib/sharingsApi';

const SharingNewPage = () => {
  const { nickname } = useAuth();
  const showToast = useToast();
  const navigate = useNavigate();

  // 저장 성공 → 알림 + 상세 페이지로 이동 / 실패 → throw 해서 폼이 에러 표시
  const handleSubmit = async (values) => {
    const { id } = await createSharing({ ...toDbValues(values), author_name: nickname });
    showToast('독서나누기가 등록되었습니다.');
    navigate(`/sharings/${id}`, { replace: true });
  };

  return (
    <div className="page page-narrow">
      <h1>독서나누기 쓰기</h1>
      <SharingForm onSubmit={handleSubmit} submitLabel="등록" onCancel={() => navigate(-1)} />
    </div>
  );
};

export default SharingNewPage;
