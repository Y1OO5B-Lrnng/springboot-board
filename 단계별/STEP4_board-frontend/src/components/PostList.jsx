export default function PostList({ posts, onSelect, onWrite }) {
  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <h2>게시글 목록</h2>
          <p>총 {posts.length}개의 게시글</p>
        </div>
        <button type="button" className="primary-button" onClick={onWrite}>
          새 글 작성
        </button>
      </div>

      {posts.length === 0 ? (
        <p className="empty-message">아직 게시글이 없습니다. 첫 글을 작성해 보세요.</p>
      ) : (
        <ul className="post-list">
          {posts.map((post) => (
            <li key={post.id}>
              <button type="button" className="post-row" onClick={() => onSelect(post.id)}>
                {/* ---- [미션 2] 제목 앞에 글 번호 #{post.id} ---- */}
                <span className="post-title">#{post.id} {post.title}</span>
                <span className="post-preview">{post.content}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
