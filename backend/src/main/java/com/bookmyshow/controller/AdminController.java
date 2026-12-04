package com.bookmyshow.controller;

import com.bookmyshow.dto.AdminDtos.*;
import com.bookmyshow.dto.BookingDtos.BookingResponse;
import com.bookmyshow.dto.BookingDtos.ShowDto;
import com.bookmyshow.service.AdminService;
import com.bookmyshow.service.ShowService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;
    private final ShowService showService;

    public AdminController(AdminService adminService, ShowService showService) {
        this.adminService = adminService;
        this.showService = showService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardStats> dashboard() {
        return ResponseEntity.ok(adminService.dashboard());
    }

    @GetMapping("/bookings")
    public ResponseEntity<List<BookingResponse>> bookings() {
        return ResponseEntity.ok(adminService.allBookings());
    }

    @PutMapping("/bookings/{bookingId}/cancel")
    public ResponseEntity<BookingResponse> cancel(@PathVariable String bookingId) {
        return ResponseEntity.ok(adminService.adminCancel(bookingId));
    }

    // ---- Show management ----
    @GetMapping("/shows")
    public ResponseEntity<List<ShowDto>> shows() {
        return ResponseEntity.ok(showService.byMovieAdmin());
    }

    @PostMapping("/shows")
    public ResponseEntity<ShowDto> createShow(@Valid @RequestBody ShowRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(showService.create(request));
    }

    @PutMapping("/shows/{showId}")
    public ResponseEntity<ShowDto> updateShow(@PathVariable Long showId,
                                              @Valid @RequestBody ShowUpdateRequest request) {
        return ResponseEntity.ok(showService.update(showId, request));
    }

    @DeleteMapping("/shows/{showId}")
    public ResponseEntity<Void> deleteShow(@PathVariable Long showId) {
        showService.delete(showId);
        return ResponseEntity.noContent().build();
    }
}
