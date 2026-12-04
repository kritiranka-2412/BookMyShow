package com.bookmyshow.service;

import com.bookmyshow.dto.AdminDtos.ReviewRequest;
import com.bookmyshow.dto.AdminDtos.ReviewResponse;
import com.bookmyshow.entity.Movie;
import com.bookmyshow.entity.Review;
import com.bookmyshow.entity.User;
import com.bookmyshow.exception.BadRequestException;
import com.bookmyshow.exception.ResourceNotFoundException;
import com.bookmyshow.repository.MovieRepository;
import com.bookmyshow.repository.ReviewRepository;
import com.bookmyshow.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final MovieRepository movieRepository;
    private final UserRepository userRepository;

    public ReviewService(ReviewRepository reviewRepository, MovieRepository movieRepository,
                         UserRepository userRepository) {
        this.reviewRepository = reviewRepository;
        this.movieRepository = movieRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public ReviewResponse create(String email, Long movieId, ReviewRequest request) {
        if (request.rating() == null) throw new BadRequestException("Rating is required");
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Movie movie = movieRepository.findById(movieId)
                .orElseThrow(() -> new ResourceNotFoundException("Movie not found with id " + movieId));
        if (reviewRepository.existsByUserIdAndMovieId(user.getId(), movieId)) {
            throw new BadRequestException("You have already reviewed this movie");
        }
        Review review = Review.builder()
                .user(user).movie(movie).rating(request.rating()).comment(request.comment())
                .build();
        review = reviewRepository.save(review);
        return toResponse(review);
    }

    @Transactional(readOnly = true)
    public List<ReviewResponse> byMovie(Long movieId) {
        return reviewRepository.findByMovieId(movieId).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public void delete(String email, Long reviewId) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found"));
        if (!review.getUser().getId().equals(user.getId()) && user.getRole() != User.Role.ADMIN) {
            throw new BadRequestException("You can only delete your own review");
        }
        reviewRepository.delete(review);
    }

    private ReviewResponse toResponse(Review r) {
        return new ReviewResponse(r.getId(), r.getMovie().getId(), r.getUser().getName(),
                r.getRating(), r.getComment(), r.getCreatedAt());
    }
}
