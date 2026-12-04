package com.bookmyshow.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class MovieDtos {

    public record CastDto(Long id, String personName, String role, String characterName, String photoUrl) {}

    public record MovieCard(
            Long id, String title, List<String> genres, String language, BigDecimal rating,
            Integer duration, LocalDate releaseDate, String posterUrl, String status) {}

    public record MovieDetail(
            Long id, String title, String description, List<String> genres, String language,
            Integer duration, LocalDate releaseDate, String certificate, BigDecimal rating,
            String posterUrl, String trailerUrl, String status, List<CastDto> cast,
            Double avgUserRating, Integer reviewCount) {}

    public record MovieRequest(
            @NotBlank String title,
            @NotBlank String description,
            @NotNull @Min(30) @Max(300) Integer duration,
            @NotNull LocalDate releaseDate,
            @Pattern(regexp = "^(U|UA|A)$", message = "Certificate must be U, UA or A") String certificate,
            @NotNull @DecimalMin("0.0") @DecimalMax("10.0") BigDecimal rating,
            String posterUrl,
            String trailerUrl,
            @NotBlank String language,
            @Pattern(regexp = "NOW_SHOWING|UPCOMING|ARCHIVED") String status,
            List<Long> genreIds,
            List<CastDto> cast) {}
}
