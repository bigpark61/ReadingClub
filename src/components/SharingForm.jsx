import { useState } from 'react';
import Button from './Button';
import Input from './Input';
import KeywordInput from './KeywordInput';
import TextArea from './TextArea';
import KeywordChips from './KeywordChips';
import MonthPicker from './MonthPicker';
import { ESSAY_MIN, validateSharing } from '../lib/validateSharing';
import { createEmptySharing } from '../lib/sharingMapper';

/**
 * 등록·수정 공용 폼
 * - 모든 입력은 controlled input (values 상태 하나로 관리)
 * - onSubmit(values) 는 Promise 를 반환: 실패하면 throw → 폼 상단에 에러 표시
 */
const SharingForm = ({ initialValues, onSubmit, submitLabel = '저장', onCancel }) => {
  const [values, setValues] = useState(() => initialValues ?? createEmptySharing());
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [hasTriedSubmit, setHasTriedSubmit] = useState(false);

  // 값 변경 → 상태 갱신, 제출을 한 번 시도한 뒤에는 입력할 때마다 다시 검사
  const setField = (name, value) => {
    const next = { ...values, [name]: value };
    setValues(next);
    if (hasTriedSubmit) setErrors(validateSharing(next));
  };

  const handleChange = (e) => setField(e.target.name, e.target.value);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setHasTriedSubmit(true);
    const nextErrors = validateSharing(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    setSubmitError('');
    try {
      await onSubmit(values);
    } catch (err) {
      setSubmitError(err.message);
      setIsSubmitting(false); // 성공 시에는 페이지가 이동하므로 실패할 때만 해제
    }
  };

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      {submitError && (
        <div className="form-alert" role="alert">
          저장에 실패했습니다: {submitError}
        </div>
      )}

      <div className="field">
        <span className="field-label">나눔 월</span>
        <MonthPicker month={values.month} onChange={(next) => setField('month', next)} />
      </div>

      <Input id="bookTitle" name="bookTitle" label="책 제목" value={values.bookTitle} onChange={handleChange} error={errors.bookTitle} />

      <KeywordInput id="keywords" keywords={values.keywords} onChange={(next) => setField('keywords', next)} error={errors.keywords} />

      <TextArea id="impression" name="impression" label="느낀점" rows={5} value={values.impression} onChange={handleChange} error={errors.impression} showCount />

      <TextArea id="question" name="question" label="나누고 싶은 질문" rows={3} value={values.question} onChange={handleChange} error={errors.question} />

      <label className="toggle">
        <input type="checkbox" checked={values.hasEssay} onChange={(e) => setField('hasEssay', e.target.checked)} />
        <span>미니에세이도 함께 쓰기</span>
      </label>

      {values.hasEssay && (
        <TextArea
          id="essay"
          name="essay"
          label="미니에세이"
          rows={10}
          value={values.essay}
          onChange={handleChange}
          error={errors.essay}
          showCount
          minCount={ESSAY_MIN}
        />
      )}

      {/* 입력값 → 미리보기: 상태가 바뀌면 바로 다시 그려짐 */}
      <section className="preview" aria-label="미리보기">
        <p className="preview-label">미리보기</p>
        <p className="card-book">📖 {values.bookTitle || '책 제목'}</p>
        {values.keywords.length > 0 ? <KeywordChips keywords={values.keywords} /> : <p className="muted">키워드를 입력하면 여기에 표시됩니다.</p>}
        <p className="preview-text">{values.impression || '느낀점이 여기에 표시됩니다.'}</p>
      </section>

      <div className="form-actions">
        {onCancel && (
          <Button variant="ghost" onClick={onCancel} disabled={isSubmitting}>
            취소
          </Button>
        )}
        <Button type="submit" isLoading={isSubmitting}>
          {isSubmitting ? '저장 중...' : submitLabel}
        </Button>
      </div>
    </form>
  );
};

export default SharingForm;
