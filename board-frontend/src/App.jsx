import { useEffect, useState } from 'react';
import PostList from './components/PostList.jsx';
import PostDetail from './components/PostDetail.jsx';
import PostForm from './components/PostForm.jsx';
import { fetchPosts, createPost } from './api/postApi.js';
// ---- [미션 1] 상세 조회 함수 ----
import { fetchPost } from './api/postApi.js';
import './App.css';

export default function App() {
  const [posts, setPosts] = useState([]); // 처음에는 빈 배열 → 서버에서 받아 채운다
  const [loading, setLoading] = useState(true); // 목록을 불러오는 중인지
  const [loadError, setLoadError] = useState(''); // 목록 불러오기 오류 문구
  const [view, setView] = useState('list'); // 'list' | 'detail' | 'form'
  const [selectedPostId, setSelectedPostId] = useState(null);
  // ---- [미션 1] 서버에서 받은 상세 글과 상세 오류 문구 ----
  const [detailPost, setDetailPost] = useState(null);
  const [detailError, setDetailError] = useState('');

  // 화면이 처음 나타날 때 한 번: GET /api/posts
  useEffect(() => {
    fetchPosts()
      .then((data) => setPosts(data))
      .catch((error) => setLoadError(error.message))
      .finally(() => setLoading(false));
  }, []);

  // ---- [미션 2] 목록 다시 불러오기: GET /api/posts ----
  function reloadPosts() {
    setLoading(true);
    setLoadError('');
    fetchPosts()
      .then((data) => setPosts(data))
      .catch((error) => setLoadError(error.message))
      .finally(() => setLoading(false));
  }

  // ---- [미션 1] 상세는 posts.find 대신 서버에서 받으므로 아래 줄은 지움 ----
  // const selectedPost = posts.find((post) => post.id === selectedPostId);

  function openPost(postId) {
    setSelectedPostId(postId);
    setView('detail');
    // ---- [미션 1] GET /api/posts/{id} (없는 번호면 404 → detailError) ----
    setDetailPost(null);
    setDetailError('');
    fetchPost(postId)
      .then((data) => setDetailPost(data))
      .catch((error) => setDetailError(error.message));
  }

  async function addPost({ title, content }) {
    // POST /api/posts → 서버(DB)가 id를 만들어 돌려준다
    const savedPost = await createPost({ title, content });

    setPosts([savedPost, ...posts]); // 서버가 돌려준 글을 목록 맨 앞에 추가
    setSelectedPostId(savedPost.id);
    // ---- [미션 1] 저장 응답이 곧 서버의 글이므로 그대로 상세에 씀 ----
    setDetailPost(savedPost);
    setDetailError('');
    setView('detail');
  }

  return (
    <main className="board">
      <header className="board-header">
        <p className="eyebrow">REACT + SPRING BOOT</p>
        <h1>우리 반 게시판</h1>
        <p className="board-description">Spring Boot API와 PostgreSQL에 연결된 게시판입니다.</p>
      </header>

      {loading && <p className="panel">게시글을 불러오는 중입니다…</p>}

      {loadError && <p className="panel form-error">{loadError}</p>}

      {!loading && !loadError && view === 'list' && (
        <PostList posts={posts} onSelect={openPost} onWrite={() => setView('form')} />
      )}

      {/* ---- [미션 2] 목록 새로고침 버튼 (PostList.jsx는 그대로 두고 App에 둠) ---- */}
      {!loading && view === 'list' && (
        <div className="form-actions">
          <button type="button" className="secondary-button" onClick={reloadPosts}>
            새로고침
          </button>
        </div>
      )}

      {/* ---- [미션 1] selectedPost 대신 서버에서 받은 detailPost, 불러오는 중·오류 표시 ---- */}
      {view === 'detail' && detailPost && (
        <PostDetail post={detailPost} onBack={() => setView('list')} />
      )}

      {view === 'detail' && !detailPost && !detailError && (
        <p className="panel">게시글 #{selectedPostId}을 불러오는 중입니다…</p>
      )}

      {view === 'detail' && detailError && (
        <section className="panel">
          <button type="button" className="text-button" onClick={() => setView('list')}>
            ← 목록으로
          </button>
          <p className="form-error">{detailError}</p>
        </section>
      )}

      {view === 'form' && (
        <PostForm onSubmit={addPost} onCancel={() => setView('list')} />
      )}
    </main>
  );
}
