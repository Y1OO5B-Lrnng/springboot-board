package com.example.board;

import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

// 🚀 한 단계 더: 클래스에 @RequestMapping("/api")를 붙여 공통 경로를 묶음
@RestController
@RequestMapping("/api")
public class TestController {

    @GetMapping("/health")   // → GET /api/health
    public Map<String, String> health() {
        return Map.of("message", "게시판 서버가 실행 중입니다.");
    }

    //=============================================================
    @GetMapping("/posts")    // → GET /api/posts  (실습 2의 /api/testlist를 바꿈)
    public List<Map<String, Object>> getPosts() {
        return List.of(
            Map.of("id", 1, "title", "첫 번째 게시글", "content", "안녕하세요!"),
            Map.of("id", 2, "title", "두 번째 게시글", "content", "게시판 실습 중입니다.")
        );
    }

    // ---- [미션 1] GET /api/hello ----
    @GetMapping("/hello")    // → GET /api/hello
    public Map<String, String> hello() {
        return Map.of("message", "안녕하세요");
    }

    // ---- [미션 2 방법 A] GET /api/posts/1 (경로 고정) ----
    @GetMapping("/posts/1")  // → GET /api/posts/1
    public Map<String, Object> getPost1() {
        return Map.of("id", 1, "title", "첫 번째 게시글", "content", "안녕하세요!");
    }

    // ---- [미션 2 방법 B] GET /api/posts/{id} (경로 변수, 도전) ----
    @GetMapping("/posts/{id}")  // → GET /api/posts/2, /api/posts/7 ...
    public Map<String, Object> getPost(@PathVariable Long id) {
        return Map.of("id", id, "title", id + "번 게시글", "content", "예시 내용입니다.");
    }
}
