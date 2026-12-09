export default function PostDetail({ post, onBack }) {
  return (
    <article className="panel">
      <button type="button" className="text-button" onClick={onBack}>
        ← 목록으로
      </button>
      <p className="eyebrow">POST #{post.id}</p>
      <h2>{post.title}</h2>
      {/* ---- [미션 3] 작성 시각 (임시 데이터 2개에는 없으므로 있을 때만 표시) ---- */}
      {post.createdAt && <p>작성 시각: {post.createdAt}</p>}
      <p className="post-content">{post.content}</p>
    </article>
  );
}
