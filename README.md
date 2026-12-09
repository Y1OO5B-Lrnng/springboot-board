# springboot-board
> 미니프로젝트 › Spring Boot 게시판 · 2026-11-30
> 실습 원본: Notion 교안 STEP 1~5 (교안은 올리지 않음)

- 글 목록, 상세, 작성만 있는 게시판을 React → Spring Boot → PostgreSQL 순서로 잇는 실습.
- 게시글 하나가 화면에서 DB까지 저장되는 길을 STEP마다 새 개념 하나씩 더하며 직접 깔아 보는 게 목표.
- 수정, 삭제, 로그인, 배포는 교안 범위 밖이라 안 함.

## 폴더 구조
| 폴더 | 실습 내용 |
|---|---|
| `board/` | • 백엔드 최종본 (STEP 5)<br>• Spring Boot 4.2 / Java 21 / Maven, MyBatis + PostgreSQL<br>• `/api/posts` GET 목록(최신 글 먼저), GET `{id}`, POST |
| `board-frontend/` | • 화면 최종본 (STEP 5)<br>• Vite + React 19, `/api` 요청을 8080으로 넘기는 프록시<br>• 목록, 상세, 작성 화면 전환과 `fetch` 호출(`src/api/postApi.js`) |
| `단계별/STEP1_board` | • `TestController` 하나로 라우팅 확인<br>• 게시글은 `List.of(...)` 상수 |
| `단계별/STEP2_board` | • Controller → Service → Repository로 나눔 (MVC)<br>• 저장은 `InMemoryPostRepository`의 `LinkedHashMap` (서버를 끄면 사라짐) |
| `단계별/STEP3_board` | • Repository를 MyBatis `PostMapper` + XML SQL로 바꿈<br>• PostgreSQL `boarddb.posts`에 저장, id는 `BIGSERIAL` |
| `단계별/STEP4_board-frontend` | • React 화면만 (백엔드 연결 없음)<br>• 게시글은 App의 `useState(initialPosts)` |

### 폴더 사이 관계

① 코드 의존

```mermaid
flowchart LR
  subgraph B["board (Spring Boot)"]
    BC["BoardController"] --> PS["PostService"]
    PS --> PM["PostMapper"]
    PM --> X["mapper/PostMapper.xml"]
    BC --> D["domain/Post, dto/PostCreateRequest"]
  end
  subgraph F["board-frontend (React)"]
    M["main.jsx"] --> A["App.jsx"]
    A --> L["PostList / PostDetail / PostForm"]
    A --> API["api/postApi.js"]
  end
```

② 실행할 때 접속

```mermaid
flowchart LR
  BR["브라우저"] -. "5173" .-> V["Vite 개발 서버 (board-frontend)"]
  V -. "/api → 8080 프록시" .-> S["Spring Boot (board)"]
  S -. "5432" .-> P["PostgreSQL boarddb.posts"]
```

- `단계별/` 폴더는 그 STEP이 끝났을 때의 사본임. 다음 STEP이 앞 코드를 고치거나 지우면서 바뀌어서 STEP마다 남겨 둠. 최종본만 보려면 `board/`, `board-frontend/`만 보면 됨.
- `board/`와 `단계별/STEP*_board`는 모두 8080을 써서 같이 켜면 안 됨. STEP 3과 최종본은 같은 `boarddb`를 씀.
- DB 계정은 환경변수 `DB_USERNAME`, `DB_PASSWORD`로만 넘김 (`application.properties`에 값 없음).

## 이론 요약

### 계층 나누기 (STEP 2)
- **Controller → Service → Repository**
  - Controller는 URL과 HTTP 메서드로 요청을 받고, Service는 처리, Repository는 저장만 맡음.
  - 이 실습에서는 STEP 3에서 Repository를 MyBatis로 바꿀 때 Controller를 한 글자도 안 고침.
  - sklearn Pipeline에서 estimator만 바꿔 끼우는 것과 같은 구조.

### MyBatis (STEP 3)
- **`@Mapper` 인터페이스**
  - 구현 클래스를 안 써도 MyBatis가 실행 중에 프록시 객체를 만들어 Bean으로 등록함.
  - XML의 `namespace`(인터페이스 전체 이름) + `id`(메서드 이름)로 SQL을 찾음.
- **`#{}` 자리표시자**
  - 로그에서는 `?`로 바뀌고 값은 PreparedStatement 파라미터로 따로 감 → 따옴표가 든 입력도 안전.
- **`useGeneratedKeys`**
  - DB의 `BIGSERIAL`이 만든 id를 `setId()`로 객체에 넣어 줌 → 그래서 `Post`를 record에서 setter 있는 클래스로 바꿈.

### React와 연결 (STEP 4~5)
- **state는 공통 부모에**
  - 목록, 상세, 작성이 모두 게시글 배열을 써서 App이 `useState`로 가짐. 작성 폼은 props로 받은 `onSubmit`만 부름.
- **Vite 프록시**
  - React 코드에는 8080이 없음. 브라우저는 5173으로만 요청하고 Vite가 8080으로 넘김 → 출처가 같아서 CORS에 안 걸림.
- **데이터 모양이 같으면 화면은 그대로**
  - `initialPosts`와 서버 응답이 같은 `id`, `title`, `content` 키라서 `PostList`, `PostDetail`은 안 고침.

## 생각해 본 것

**1. (/단계별/STEP1_board) 요청 중 어떤 정보가 Controller 메서드를 선택하게 했나?**
HTTP 메서드와 경로 두 가지임. 같은 `/api/health`라도 GET은 `health()`로 가고 POST는 405가 나서, 경로만 맞아서는 안 되고 메서드까지 맞아야 함. 경로는 클래스의 `@RequestMapping("/api")`와 메서드의 `@GetMapping("/health")`를 이어 붙인 값으로 비교됨. `/api/posts/1`처럼 고정 경로와 `{id}` 경로가 둘 다 맞으면 더 구체적인 고정 경로가 뽑힘.

**2. (/단계별/STEP1_board) 게시글 데이터는 어디에 있나? 지금 구조로 새 글을 추가할 수 있나?**
`TestController.getPosts()` 안에 `List.of(...)`로 적어 둔 상수임. 요청마다 같은 리스트를 새로 만들어 돌려줄 뿐 저장된 곳이 없음. POST 매핑도 없고, `List.of` 리스트는 원소를 추가할 수 없고, 서버를 끄면 다 없어져서 불가능함. 글을 쌓아 둘 저장 담당이 따로 있어야 함.

**3. (/단계별/STEP1_board) Controller 한 곳에 검증, 처리, 저장 코드가 다 들어가면 어떤 불편이 생기나?**
노트북 셀 하나에 전처리, 학습, 저장을 다 넣은 것과 같아서 한 부분만 바꿔도 전체를 손봐야 함. 저장을 PostgreSQL로 바꾸면 요청 처리 코드까지 고쳐야 함. 검증만 확인하려 해도 HTTP 요청을 보내야 해서 번거로움.

**4. (/단계별/STEP2_board) 게시글 데이터는 지금 어디에 저장되어 있나?**
서버 프로세스(JVM) 메모리 안, `InMemoryPostRepository`의 `posts` 필드(`LinkedHashMap<Long, Post>`)에 있음. 파일이나 DB에는 아무것도 안 써짐. 노트북 커널의 DataFrame 변수에 행을 추가하고 `to_csv`를 안 한 상태와 같음.

**5. (/단계별/STEP2_board) 서버를 다시 켜면 왜 게시글이 남아 있지 않나?**
서버를 끄면 프로세스 메모리가 사라지고, 다시 켤 때 `new LinkedHashMap<>()`, `new AtomicLong(1)`이 새로 만들어지기 때문임. 실제로 재시작 후 목록 `[]`, `/api/posts/1` 404, 새 글 id가 다시 1이었음.

**6. (/단계별/STEP2_board) Repository의 저장 방법만 바꾸면 Controller와 화면은 얼마나 달라져야 하나?**
거의 안 바뀜. `PostService`는 인터페이스 `PostRepository`의 `save`, `findAll`, `findById`만 알아서, 같은 메서드를 가진 구현체로 바꾸면 Controller, Service, 화면이 받는 JSON은 그대로임. 다만 STEP 3은 Repository를 MyBatis Mapper로 바꾸니 Service의 주입 부분은 조금 손댐.

**7. (/단계별/STEP3_board) Controller와 Service의 호출 흐름은 STEP 2와 어떻게 같은가?**
`BoardController` → `PostService.createPost/getPosts/getPost` 순서와 메서드 이름이 똑같고 Controller 파일은 안 바꿈. URL, 상태 코드(201/200/404)도 같음. 달라진 건 Service가 부르는 대상이 `PostRepository`에서 `PostMapper`로 바뀐 것뿐임. 응답 JSON의 키 순서만 `title,content,id`로 바뀜.

**8. (/단계별/STEP3_board) PostMapper의 구현 클래스를 안 만들었는데 저장이 되는 이유는?**
`@Mapper` 인터페이스를 MyBatis 스타터가 찾아서, 메서드를 부르면 XML의 같은 id SQL을 실행하는 프록시를 실행 중에 만들어 Bean으로 등록하기 때문임. 그래서 `PostService` 생성자에 `PostMapper`를 넣어 줄 수 있음.

**9. (/단계별/STEP3_board) `findAll()`은 XML의 어떤 SQL과 무엇으로 연결되나?**
`<select id="findAll">`과 연결됨. XML `namespace`(= `com.example.board.repository.PostMapper`)와 `id`(= 메서드 이름) 두 개로 찾음. 로그 이름도 `c.e.board.repository.PostMapper.findAll`로 찍혀서 "namespace.id"가 곧 SQL의 주소임.

**10. (/단계별/STEP3_board) 응답의 id는 어디서 만들어져 Post 객체에 들어왔나?**
PostgreSQL의 `BIGSERIAL`(시퀀스)이 INSERT 때 만듦. Java 쪽에서는 id를 안 넣음(INSERT 로그 Parameters에 title, content만). `useGeneratedKeys="true" keyProperty="id"`가 DB가 만든 키를 `post.setId()`로 넣어서, 그래서 Post를 record에서 setter 있는 일반 클래스로 바꿔야 했음.

**11. (/단계별/STEP3_board) 서버를 다시 켜도 데이터가 남는 이유는?**
글이 JVM 메모리가 아니라 별도 프로세스인 PostgreSQL의 디스크에 저장되기 때문임. 서버 PID가 바뀌어도 id 1, 2가 그대로 있었고 새 글은 id 3을 받음(시퀀스도 DB에 있음). 커널 변수에서 `to_sql`로 DB에 써 둔 상태로 바뀐 것.

**12. (/단계별/STEP3_board) 콘솔 SQL 로그와 XML의 SQL은 무엇이 같고 무엇이 다른가?**
테이블, 열, `ORDER BY id`는 같음. XML의 `#{title}` 같은 자리가 로그에서는 `?`로 바뀌고 값은 `Parameters:`로 따로 찍힘. 줄바꿈과 들여쓰기는 한 줄로 합쳐짐. 값을 SQL 문자열에 이어 붙이지 않고 PreparedStatement 파라미터로 보내기 때문임.

**13. (/단계별/STEP4_board-frontend) 게시글 배열은 어느 컴포넌트가 가지나? 왜 PostList가 아닌가?**
App이 `useState(initialPosts)`로 가짐. 목록은 읽고, 상세는 `find`로 하나를 고르고, 작성은 추가해야 해서 셋의 공통 부모에 둠. PostList에 두면 형제인 PostDetail, PostForm이 그 값을 볼 방법이 없음.

**14. (/단계별/STEP4_board-frontend) PostForm은 posts를 모르는데 어떻게 새 글을 추가했나?**
App이 `addPost`를 `onSubmit` props로 넘겨서임. PostForm은 `onSubmit({ title, content })`만 부르고 `setPosts([newPost, ...posts])`는 App이 함. set 함수로 새 배열을 받아 React가 App을 다시 그림.

**15. (/단계별/STEP4_board-frontend) 새로고침 후에도 글이 남으려면 무엇이 필요한가?**
글을 브라우저 메모리가 아니라 PostgreSQL `posts` 테이블에 저장해야 함. 저장할 때 `POST /api/posts`, 처음 열 때 `GET /api/posts`로 서버에 물으면 됨(STEP 5). 지금은 새로고침하면 `initialPosts` 2개로 돌아감. STEP 2에서 서버를 껐다 켜면 글이 사라진 것과 같은 이유임.

**16. (/단계별/STEP4_board-frontend) `initialPosts`와 STEP 3의 `GET /api/posts` 응답은 무엇이 같나?**
둘 다 `id`, `title`, `content` 세 키를 가진 객체 배열이라 STEP 5에서 서버 응답을 그대로 넣을 수 있음. 다른 점은 순서(STEP 3은 1, 2 / initialPosts는 2, 1)와 id를 만드는 쪽(화면의 최대값 + 1 / DB의 BIGSERIAL).

**17. (/board-frontend) React 코드에 8080이 없는데 어떻게 Spring Boot까지 요청이 갔나?**
React는 `/api/posts`처럼 자기 주소(5173)로만 요청함. Vite 개발 서버가 `server.proxy`의 `'/api'` 규칙으로 `http://localhost:8080/api/posts`에 대신 보내고 응답을 돌려줌. 8080을 직접 쓰면 출처가 달라 CORS로 막힘. 8080 주소는 `vite.config.js` 한 곳에만 있음.

**18. (/board-frontend) 새 글의 id는 누가 만들었나? STEP 4와 비교하면?**
PostgreSQL의 `BIGSERIAL`이 만듦. React는 `title`, `content`만 보내고 응답의 id를 그대로 씀. STEP 4는 화면이 `Math.max(...) + 1`로 임시 번호를 만들었음. 지운 번호를 건너뛰고 이어지는 것에서 DB가 번호를 관리한다는 게 보임.

**19. (/board-frontend) `createPost`의 fetch 옵션은 Postman의 어느 부분과 짝이 되나?**
`method: 'POST'`는 메서드 드롭다운, `headers: { 'Content-Type': 'application/json' }`는 Body raw + JSON을 고르면 붙는 헤더, `body: JSON.stringify(...)`는 Body 입력칸임. `response.ok`, `response.status`는 상태 코드(201), `response.json()`은 응답 본문에 해당함.

**20. (/board) 백엔드에서 바꾼 건 SQL 한 단어(`DESC`)뿐인데 Controller, Service는 왜 안 고쳐도 됐나?**
Controller는 요청을 누가 보냈는지 상관없이 URL, 메서드, JSON 모양만 봄. Postman에서 오든 프록시를 거친 React에서 오든 같은 `POST /api/posts` + JSON임. 정렬은 쿼리의 일이라 `PostMapper.xml`만 바꾸면 됨.

**21. (/board-frontend) PostList, PostDetail은 한 줄도 안 고쳤는데 왜 서버 데이터를 보여 주나?**
두 컴포넌트는 `id`, `title`, `content` 키를 가진 객체를 props로 받기만 함. `initialPosts`와 서버 응답이 같은 키라서 값의 출처만 바뀌고 모양은 같음. 키 순서가 달라도 이름으로 꺼내서 상관없음.

**22. (/board) 코드는 안 바꿨는데 psql로 넣은 글이 화면에 나오는 이유는?**
화면은 열 때마다 `GET /api/posts`를 부르고 `findAll`은 그때마다 `posts` 테이블을 새로 읽음. 그래서 누가 넣었든 테이블에 있는 행이면 다 나옴. psql INSERT 뒤 새로고침만 했는데 그 글이 맨 위에 나왔고, id도 같은 시퀀스에서 받음.

## 실행 방법

준비: Java 21, Node.js, PostgreSQL. DB와 테이블은 처음 한 번 만듦.

```powershell
$env:PGPASSWORD = "설치 때 정한 비밀번호"
psql -U postgres -h localhost -c "CREATE DATABASE boarddb;"
psql -U postgres -h localhost -d boarddb -c "CREATE TABLE posts (id BIGSERIAL PRIMARY KEY, title VARCHAR(200), content TEXT);"
```

```powershell
# 터미널 ① 백엔드
cd board
$env:DB_USERNAME = "postgres"
$env:DB_PASSWORD = "설치 때 정한 비밀번호"
.\mvnw.cmd spring-boot:run      # "Started BoardApplication"이 보이면 8080 준비 완료
```

```powershell
# 터미널 ② 프론트엔드
cd board-frontend
npm install                     # 처음 한 번
npm run dev
```

- 브라우저: http://localhost:5173/ (게시판), http://localhost:5173/api/posts (프록시를 거친 JSON)
- 환경변수는 그 터미널 창에서만 유효함. 비밀번호는 어떤 파일에도 적지 않음.
- `단계별/` STEP을 돌릴 때도 같은 방법으로 그 폴더에서 실행함 (STEP 1, 2는 DB 환경변수 필요 없음).
