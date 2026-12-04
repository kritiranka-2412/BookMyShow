package com.bookmyshow.controller;

import com.bookmyshow.dto.MovieDtos.MovieCard;
import com.bookmyshow.dto.MovieDtos.MovieDetail;
import com.bookmyshow.dto.MovieDtos.MovieRequest;
import com.bookmyshow.service.MovieService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/movies")
public class MovieController {

    private final MovieService movieService;

    public MovieController(MovieService movieService) {
        this.movieService = movieService;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> movies(
            @RequestParam(required = false) String title,
            @RequestParam(required = false) String genre,
            @RequestParam(required = false) String language,
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(Map.of(
                "movies", movieService.search(title, genre, language, status)));
    }

    @GetMapping("/now-showing")
    public ResponseEntity<List<MovieCard>> nowShowing() {
        return ResponseEntity.ok(movieService.nowShowing());
    }

    @GetMapping("/trending")
    public ResponseEntity<List<MovieCard>> trending() {
        return ResponseEntity.ok(movieService.trending());
    }

    @GetMapping("/upcoming")
    public ResponseEntity<List<MovieCard>> upcoming() {
        return ResponseEntity.ok(movieService.upcoming());
    }

    @GetMapping("/{id}")
    public ResponseEntity<MovieDetail> detail(@PathVariable Long id) {
        return ResponseEntity.ok(movieService.getDetail(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<MovieCard> create(@Valid @RequestBody MovieRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(movieService.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<MovieCard> update(@PathVariable Long id, @Valid @RequestBody MovieRequest request) {
        return ResponseEntity.ok(movieService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        movieService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
