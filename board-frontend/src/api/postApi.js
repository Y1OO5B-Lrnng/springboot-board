// Spring Boot의 게시글 API 주소 (Vite 프록시가 http://localhost:8080 으로 전달)
const BASE_URL = '/api/posts';

// 목록 조회: GET /api/posts
export async function fetchPosts() {
  const response = await fetch(BASE_URL);
  if (!response.ok) {
    throw new Error(`목록을 불러오지 못했습니다. (상태 코드 ${response.status})`);
  }
  return response.json();
}

// 게시글 작성: POST /api/posts
export async function createPost({ title, content }) {
  const response = await fetch(BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, content }),
  });
  if (!response.ok) {
    throw new Error(`게시글을 저장하지 못했습니다. (상태 코드 ${response.status})`);
  }
  return response.json();
}

// ---- [미션 1] 상세 조회: GET /api/posts/{id} ----
export async function fetchPost(id) {
  const response = await fetch(`${BASE_URL}/${id}`);
  if (!response.ok) {
    throw new Error(`게시글을 불러오지 못했습니다. (상태 코드 ${response.status})`);
  }
  return response.json();
}
