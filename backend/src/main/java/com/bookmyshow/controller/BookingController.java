package com.bookmyshow.controller;

import com.bookmyshow.dto.BookingDtos.BookingResponse;
import com.bookmyshow.dto.BookingDtos.CreateBookingRequest;
import com.bookmyshow.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    public ResponseEntity<BookingResponse> create(
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody CreateBookingRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(bookingService.create(principal.getUsername(), request));
    }

    @GetMapping("/my")
    public ResponseEntity<List<BookingResponse>> my(@AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(bookingService.myBookings(principal.getUsername()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BookingResponse> get(@AuthenticationPrincipal UserDetails principal,
                                              @PathVariable String id) {
        return ResponseEntity.ok(bookingService.get(principal.getUsername(), id));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<BookingResponse> cancel(@AuthenticationPrincipal UserDetails principal,
                                                  @PathVariable String id) {
        return ResponseEntity.ok(bookingService.cancel(principal.getUsername(), id));
    }
}
