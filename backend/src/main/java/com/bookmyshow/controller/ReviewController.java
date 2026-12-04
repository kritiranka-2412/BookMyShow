package com.bookmyshow.controller;

import com.bookmyshow.dto.AdminDtos.ReviewRequest;
import com.bookmyshow.dto.AdminDtos.ReviewResponse;
import com.bookmyshow.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @PostMapping("/movie/{movieId}")
    public ResponseEntity<ReviewResponse> create(@AuthenticationPrincipal UserDetails principal,
                                                 @PathVariable Long movieId,
                                                 @Valid @RequestBody ReviewRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(reviewService.create(principal.getUsername(), movieId, request));
    }

    @GetMapping("/movie/{movieId}")
    public ResponseEntity<List<ReviewResponse>> byMovie(@PathVariable Long movieId) {
        return ResponseEntity.ok(reviewService.byMovie(movieId));
    }

    @DeleteMapping("/{reviewId}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal UserDetails principal,
                                       @PathVariable Long reviewId) {
        reviewService.delete(principal.getUsername(), reviewId);
        return ResponseEntity.noContent().build();
    }
}
