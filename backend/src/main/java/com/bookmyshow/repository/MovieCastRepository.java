package com.bookmyshow.repository;

import com.bookmyshow.entity.MovieCast;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MovieCastRepository extends JpaRepository<MovieCast, Long> {
    List<MovieCast> findByMovieId(Long movieId);
    void deleteByMovieId(Long movieId);
}
