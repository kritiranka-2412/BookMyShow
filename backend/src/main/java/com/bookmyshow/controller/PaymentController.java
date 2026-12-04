package com.bookmyshow.controller;

import com.bookmyshow.dto.BookingDtos.PaymentResponse;
import com.bookmyshow.service.PaymentService;
import com.bookmyshow.dto.BookingDtos.PaymentRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping("/process")
    public ResponseEntity<PaymentResponse> process(
            @AuthenticationPrincipal UserDetails principal,
            @RequestBody PaymentRequest request) {
        PaymentResponse result = paymentService.process(principal.getUsername(), request);
        if ("FAILED".equals(result.status())) {
            return ResponseEntity.badRequest().body(result);
        }
        return ResponseEntity.ok(result);
    }

    @GetMapping("/{id}")
    public ResponseEntity<PaymentResponse> get(@PathVariable Long id) {
        return ResponseEntity.ok(paymentService.get(id));
    }

    @GetMapping("/booking/{bookingId}")
    public ResponseEntity<PaymentResponse> byBooking(@PathVariable String bookingId) {
        return ResponseEntity.ok(paymentService.byBooking(bookingId));
    }
}
