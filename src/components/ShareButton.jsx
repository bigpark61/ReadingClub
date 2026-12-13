import Button from './Button';
import { useToast } from '../contexts/ToastContext';

// 모바일은 Web Share API(공유 시트), 그 외는 클립보드 복사
const ShareButton = ({ title, text }) => {
  const showToast = useToast();

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, text, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      showToast('링크가 복사되었습니다.');
    } catch (err) {
      if (err.name === 'AbortError') return; // 사용자가 공유 시트를 닫음
      showToast('링크 복사에 실패했습니다.', 'error');
    }
  };

  return (
    <Button variant="secondary" onClick={handleShare}>
      🔗 공유하기
    </Button>
  );
};

export default ShareButton;
