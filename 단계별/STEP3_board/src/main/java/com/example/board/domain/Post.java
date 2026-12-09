package com.example.board.domain;

public class Post {
    private Long id;
    private String title;
    private String content;

    public Post() {
        // MyBatis가 조회 결과로 객체를 만들 때 사용하는 기본 생성자
    }

    public Post(String title, String content) {
        this.title = title;
        this.content = content;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
}
