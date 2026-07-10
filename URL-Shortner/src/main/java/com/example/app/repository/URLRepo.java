package com.example.app.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.app.entity.URLEntity;
import java.util.Optional;


public interface URLRepo extends JpaRepository<URLEntity, Long>{
    Optional<URLEntity> findByShortcode(String shortcode);
}
