package com.example.board.repository;

import com.example.board.domain.Post;
import java.util.List;
import java.util.Optional;

public interface PostRepository {
    Post save(String title, String content);
    List<Post> findAll();
    Optional<Post> findById(Long id);
}
