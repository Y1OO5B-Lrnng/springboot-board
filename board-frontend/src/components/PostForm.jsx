import { useState } from 'react';

export default function PostForm({ onSubmit, onCancel }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false); // 서버에 저장 중인지

  async function handleSubmit(event) {
    event.preventDefault(); // 브라우저가 페이지를 새로고침하지 않게 막는다

    const cleanTitle = title.trim();
    const cleanContent = content.trim();
    if (!cleanTitle || !cleanContent) {
      setError('제목과 내용을 모두 입력하세요. (공백만 입력할 수 없습니다)');
      return;
    }

    setError('');
    setSaving(true);
    try {
      await onSubmit({ title: cleanTitle, content: cleanContent }); // 서버 응답을 기다린다
    } catch (submitError) {
      setError(submitError.message); // 저장 실패 → 입력한 내용은 그대로 두고 오류만 보여 준다
      setSaving(false);
    }
  }

  return (
    <section className="panel">
      <h2>새 게시글 작성</h2>
      <form className="post-form" onSubmit={handleSubmit}>
        <label htmlFor="post-title">제목</label>
        <input
          id="post-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="제목을 입력하세요"
          maxLength={200}
          required
        />

        <label htmlFor="post-content">내용</label>
        <textarea
          id="post-content"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="내용을 입력하세요"
          rows={7}
          required
        />

        {error && <p className="form-error">{error}</p>}

        <div className="form-actions">
          <button type="button" className="secondary-button" onClick={onCancel}>
            취소
          </button>
          <button type="submit" className="primary-button" disabled={saving}>
            {saving ? '저장 중…' : '저장'}
          </button>
        </div>
      </form>
    </section>
  );
}
