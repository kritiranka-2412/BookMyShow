package com.bookmyshow.service;

import com.bookmyshow.dto.MovieDtos.*;
import com.bookmyshow.entity.Genre;
import com.bookmyshow.entity.Movie;
import com.bookmyshow.entity.MovieCast;
import com.bookmyshow.entity.Review;
import com.bookmyshow.exception.BadRequestException;
import com.bookmyshow.exception.ResourceNotFoundException;
import com.bookmyshow.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class MovieService {

    private final MovieRepository movieRepository;
    private final GenreRepository genreRepository;
    private final MovieCastRepository castRepository;
    private final ReviewRepository reviewRepository;

    public MovieService(MovieRepository movieRepository, GenreRepository genreRepository,
                        MovieCastRepository castRepository, ReviewRepository reviewRepository) {
        this.movieRepository = movieRepository;
        this.genreRepository = genreRepository;
        this.castRepository = castRepository;
        this.reviewRepository = reviewRepository;
    }

    @Transactional
    public List<MovieCard> search(String title, String genre, String language, String status) {
        List<Movie> movies;
        if (title != null && !title.isBlank()) {
            movies = movieRepository.findByTitleContainingIgnoreCase(title.trim());
        } else if (genre != null && !genre.isBlank()) {
            movies = movieRepository.findByGenres_NameIgnoreCaseAndStatus(genre.trim(), Movie.Status.NOW_SHOWING);
            List<Movie> upcoming = movieRepository.findByGenres_NameIgnoreCaseAndStatus(genre.trim(), Movie.Status.UPCOMING);
            movies = new ArrayList<>(movies);
            movies.addAll(upcoming);
        } else if (language != null && !language.isBlank()) {
            movies = movieRepository.findByLanguageIgnoreCaseAndStatus(language.trim(), Movie.Status.NOW_SHOWING);
        } else if (status != null && !status.isBlank()) {
            movies = movieRepository.findByStatusOrderByReleaseDateDesc(Movie.Status.valueOf(status));
        } else {
            movies = movieRepository.findAll();
        }
        return movies.stream().map(this::toCard).collect(Collectors.toList());
    }

    @Transactional
    public List<MovieCard> nowShowing() {
        return movieRepository.findByStatusOrderByReleaseDateDesc(Movie.Status.NOW_SHOWING)
                .stream().map(this::toCard).collect(Collectors.toList());
    }

    @Transactional
    public List<MovieCard> trending() {
        return movieRepository.findByStatusOrderByReleaseDateDesc(Movie.Status.NOW_SHOWING)
                .stream()
                .sorted((a, b) -> b.getRating().compareTo(a.getRating()))
                .map(this::toCard)
                .collect(Collectors.toList());
    }

    @Transactional
    public List<MovieCard> upcoming() {
        return movieRepository.findByStatusOrderByReleaseDateDesc(Movie.Status.UPCOMING)
                .stream().map(this::toCard).collect(Collectors.toList());
    }

    @Transactional
    public MovieDetail getDetail(Long id) {
        Movie movie = movieRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Movie not found with id " + id));
        List<Review> reviews = reviewRepository.findByMovieId(id);
        double avg = reviews.stream().mapToInt(Review::getRating).average().orElse(0);
        return new MovieDetail(
                movie.getId(), movie.getTitle(), movie.getDescription(),
                movie.getGenres().stream().map(Genre::getName).collect(Collectors.toList()),
                movie.getLanguage(), movie.getDuration(), movie.getReleaseDate(),
                movie.getCertificate(), movie.getRating(), movie.getPosterUrl(),
                movie.getTrailerUrl(), movie.getStatus().name(),
                movie.getCast().stream().map(c -> new CastDto(c.getId(), c.getPersonName(),
                        c.getRole().name(), c.getCharacterName(), c.getPhotoUrl()))
                        .collect(Collectors.toList()),
                Math.round(avg * 10) / 10.0, reviews.size());
    }

    @Transactional
    public MovieCard create(MovieRequest request) {
        Movie movie = new Movie();
        applyFields(movie, request);
        movieRepository.save(movie);
        return toCard(movie);
    }

    @Transactional
    public MovieCard update(Long id, MovieRequest request) {
        Movie movie = movieRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Movie not found with id " + id));
        applyFields(movie, request);
        castRepository.deleteByMovieId(id);
        movie.getCast().clear();
        if (request.cast() != null) {
            for (CastDto c : request.cast()) {
                MovieCast mc = MovieCast.builder()
                        .movie(movie).personName(c.personName())
                        .role(MovieCast.CrewRole.valueOf(c.role()))
                        .characterName(c.characterName()).photoUrl(c.photoUrl())
                        .build();
                movie.getCast().add(mc);
            }
        }
        movieRepository.save(movie);
        movieRepository.flush();
        return toCard(movie);
    }

    @Transactional
    public void delete(Long id) {
        if (!movieRepository.existsById(id)) {
            throw new ResourceNotFoundException("Movie not found with id " + id);
        }
        movieRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List<String> allGenres() {
        return genreRepository.findAll().stream().map(Genre::getName).sorted().collect(Collectors.toList());
    }

    private void applyFields(Movie movie, MovieRequest request) {
        if (request.title() == null || request.title().isBlank()) throw new BadRequestException("Title is required");
        movie.setTitle(request.title());
        movie.setDescription(request.description());
        movie.setDuration(request.duration());
        movie.setReleaseDate(request.releaseDate());
        movie.setCertificate(request.certificate());
        movie.setRating(request.rating());
        movie.setPosterUrl(request.posterUrl());
        movie.setTrailerUrl(request.trailerUrl());
        movie.setLanguage(request.language());
        movie.setStatus(Movie.Status.valueOf(request.status() == null ? "NOW_SHOWING" : request.status()));
        movie.getGenres().clear();
        if (request.genreIds() != null) {
            for (Long gid : request.genreIds()) {
                Genre g = genreRepository.findById(gid)
                        .orElseThrow(() -> new ResourceNotFoundException("Genre not found: " + gid));
                movie.getGenres().add(g);
            }
        }
        if (movie.getId() == null && request.cast() != null) {
            for (CastDto c : request.cast()) {
                MovieCast mc = MovieCast.builder()
                        .movie(movie).personName(c.personName())
                        .role(MovieCast.CrewRole.valueOf(c.role()))
                        .characterName(c.characterName()).photoUrl(c.photoUrl())
                        .build();
                movie.getCast().add(mc);
            }
        }
    }

    private MovieCard toCard(Movie m) {
        return new MovieCard(m.getId(), m.getTitle(),
                m.getGenres().stream().map(Genre::getName).collect(Collectors.toList()),
                m.getLanguage(), m.getRating(), m.getDuration(), m.getReleaseDate(),
                m.getPosterUrl(), m.getStatus().name());
    }
}
