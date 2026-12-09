package com.example.board.service;

import com.example.board.domain.Post;
import com.example.board.repository.PostMapper;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;

@Service
public class PostService {
    private final PostMapper postMapper;

    public PostService(PostMapper postMapper) {
        this.postMapper = postMapper;
    }

    public Post createPost(String title, String content) {
        Post post = new Post(title, content);
        postMapper.insert(post);   // 실행 후 post.getId()에 DB가 만든 id가 들어 있다
        return post;
    }

    public List<Post> getPosts() {
        return postMapper.findAll();
    }

    public Optional<Post> getPost(Long id) {
        return postMapper.findById(id);
    }
}
