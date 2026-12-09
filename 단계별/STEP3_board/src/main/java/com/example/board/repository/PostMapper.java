package com.example.board.repository;

import com.example.board.domain.Post;
import java.util.List;
import java.util.Optional;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface PostMapper {
    void insert(Post post);

    List<Post> findAll();

    Optional<Post> findById(Long id);
}
