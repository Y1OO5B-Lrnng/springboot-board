import { useState } from 'react';
import PostList from './components/PostList.jsx';
import PostDetail from './components/PostDetail.jsx';
import PostForm from './components/PostForm.jsx';
import './App.css';

const initialPosts = [
  { id: 2, title: '두 번째 게시글', content: 'React 화면에서 목록을 만들고 있어요.' },
  { id: 1, title: '첫 번째 게시글', content: '게시판 프로젝트를 시작했습니다.' },
];

export default function App() {
  const [posts, setPosts] = useState(initialPosts);
  const [view, setView] = useState('list'); // 'list' | 'detail' | 'form'
  const [selectedPostId, setSelectedPostId] = useState(null);

  const selectedPost = posts.find((post) => post.id === selectedPostId);

  function openPost(postId) {
    setSelectedPostId(postId);
    setView('detail');
  }

  function addPost({ title, content }) {
    // 임시 번호: 지금 있는 id 중 가장 큰 값 + 1 (나중에는 DB가 id를 만들어 줌)
    const nextId = posts.length === 0 ? 1 : Math.max(...posts.map((post) => post.id)) + 1;
    // ---- [미션 3] 작성 시각 createdAt 추가 ----
    const newPost = { id: nextId, title, content, createdAt: new Date().toLocaleString('ko-KR') };

    setPosts([newPost, ...posts]); // 기존 배열을 고치지 않고 새 배열을 만든다
    // ---- [미션 4] 저장 후 상세 대신 목록으로 ----
    // 원래 두 줄: setSelectedPostId(newPost.id); setView('detail');
    // 목록으로 가면 선택한 글 번호가 필요 없어서 setSelectedPostId 줄을 지우고, 'detail'을 'list'로 바꿈
    setView('list');
  }

  return (
    <main className="board">
      <header className="board-header">
        <p className="eyebrow">REACT PRACTICE</p>
        <h1>우리 반 게시판</h1>
        <p className="board-description">임시 데이터로 목록, 상세, 작성을 연습합니다.</p>
      </header>

      {view === 'list' && (
        <PostList posts={posts} onSelect={openPost} onWrite={() => setView('form')} />
      )}

      {view === 'detail' && selectedPost && (
        <PostDetail post={selectedPost} onBack={() => setView('list')} />
      )}

      {view === 'form' && (
        <PostForm onSubmit={addPost} onCancel={() => setView('list')} />
      )}
    </main>
  );
}
