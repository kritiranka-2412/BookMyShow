package com.bookmyshow.repository;

import com.bookmyshow.entity.Movie;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import java.util.List;

public interface MovieRepository extends JpaRepository<Movie, Long>, JpaSpecificationExecutor<Movie> {
    List<Movie> findByStatusOrderByReleaseDateDesc(Movie.Status status);
    List<Movie> findByTitleContainingIgnoreCaseAndStatus(String title, Movie.Status status);
    List<Movie> findByTitleContainingIgnoreCase(String title);
    List<Movie> findByLanguageIgnoreCaseAndStatus(String language, Movie.Status status);
    List<Movie> findByGenres_NameIgnoreCaseAndStatus(String genre, Movie.Status status);
    List<Movie> findByTitleContainingIgnoreCaseAndLanguageIgnoreCase(String title, String language);
}
