package com.bookmyshow.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

public class BookingDtos {

    public record TheatreDto(Long id, String name, String address, String city, String state, int totalScreens) {}

    public record ScreenDto(Long id, int screenNumber, int totalSeats) {}

    public record ShowDto(Long id, Long movieId, String movieTitle, Long theatreId, String theatreName,
                           Long screenId, int screenNumber, LocalDate showDate, LocalTime showTime,
                           BigDecimal ticketPrice, String status) {}

    public record SeatDto(Long showSeatId, String row, int number, String label, String category,
                          String status, BigDecimal price) {}

    public record CreateBookingRequest(
            @NotNull Long showId,
            @NotEmpty List<@NotNull Long> showSeatIds) {}

    public record PaymentRequest(
            @NotBlank String bookingId,
            @Pattern(regexp = "UPI|DEBIT_CARD|CREDIT_CARD|NET_BANKING") String method,
            String upiVpa,
            String cardNumber,
            String cardExpiry,
            String cardCvv,
            String bankName) {}

    public record BookingResponse(
            String bookingId, Long userId, Long showId, String movieTitle, String theatreName,
            int screenNumber, LocalDate showDate, LocalTime showTime, int numberOfSeats,
            BigDecimal totalAmount, String bookingStatus, String paymentStatus,
            LocalDateTime expiresAt, List<String> seatLabels, String qrCode) {}

    public record PaymentResponse(Long paymentId, String bookingId, String method,
                                  String transactionId, BigDecimal amount, String status,
                                  String message) {}
}
