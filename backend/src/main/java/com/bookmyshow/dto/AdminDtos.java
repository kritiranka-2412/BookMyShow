package com.bookmyshow.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public class AdminDtos {

    public record TheatreRequest(
            @NotBlank String name,
            @NotBlank String address,
            @NotBlank String city,
            @NotBlank String state,
            @Min(1) int totalScreens) {}

    public record ShowRequest(
            @NotNull Long movieId,
            @NotNull Long theatreId,
            @NotNull Long screenId,
            @NotNull LocalDate showDate,
            @NotNull LocalTime showTime,
            @DecimalMin("1.0") BigDecimal ticketPrice) {}

    public record ShowUpdateRequest(
            LocalDate showDate, LocalTime showTime, BigDecimal ticketPrice) {}

    public record DashboardStats(long totalUsers, long totalMovies, long totalTheatres,
                                 long totalShows, long totalBookings, long confirmedBookings,
                                 BigDecimal totalRevenue, double occupancyRate,
                                 List<MovieStats> topMovies) {}

    public record MovieStats(Long movieId, String title, long bookings, BigDecimal revenue) {}

    public record EventRequest(
            @NotBlank String title,
            @Pattern(regexp = "CONCERT|PLAY|SPORT|STANDUP|FESTIVAL") String category,
            String description, @NotBlank String venue, @NotBlank String city,
            @NotNull LocalDate eventDate, @NotNull BigDecimal priceFrom,
            String imageUrl, String language) {}

    public record ReviewRequest(@Min(1) @Max(5) Integer rating, @Size(max = 1000) String comment) {}

    public record ReviewResponse(Long id, Long movieId, String userName, Integer rating,
                                 String comment, java.time.LocalDateTime createdAt) {}
}
