package com.bookmyshow.service;

import com.bookmyshow.dto.BookingDtos.PaymentRequest;
import com.bookmyshow.dto.BookingDtos.PaymentResponse;
import com.bookmyshow.entity.*;
import com.bookmyshow.exception.BadRequestException;
import com.bookmyshow.exception.ResourceNotFoundException;
import com.bookmyshow.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final BookingService bookingService;

    public PaymentService(PaymentRepository paymentRepository, BookingRepository bookingRepository,
                          UserRepository userRepository, BookingService bookingService) {
        this.paymentRepository = paymentRepository;
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
        this.bookingService = bookingService;
    }

    /**
     * Simulated payment gateway. Payment rules (documented for demo):
     *  - UPI: a valid VPA like name@bank is required; the VPA "fail@upi" always declines.
     *  - Cards: 16 digits that pass the Luhn check; a card ending in 0000 always declines;
     *    expiry must be MM/yy in the future; CVV must be 3 digits.
     *  - Net banking: bank name required; bank "FAILED BANK" declines.
     * On decline the held seats are released and the booking marked FAILED.
     */
    @Transactional
    public PaymentResponse process(String email, PaymentRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Booking booking = bookingRepository.findById(request.bookingId())
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + request.bookingId()));
        if (!booking.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("You can only pay for your own bookings");
        }
        if (booking.getBookingStatus() != Booking.BookingStatus.PENDING) {
            throw new BadRequestException("This booking is no longer awaiting payment (status: "
                    + booking.getBookingStatus() + ")");
        }
        if (bookingService.isExpired(booking)) {
            bookingService.release(booking);
            throw new BadRequestException("Payment hold expired. Your seats were released. Please book again.");
        }

        Payment.Method method = Payment.Method.valueOf(request.method());
        String gatewayResult = simulateGateway(method, request);

        String transactionId = "TXN-" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"))
                + "-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        BigDecimal amount = booking.getTotalAmount();

        if ("SUCCESS".equals(gatewayResult)) {
            Payment payment = Payment.builder()
                    .booking(booking).method(method).transactionId(transactionId)
                    .amount(amount).status(Payment.Status.SUCCESS).build();
            payment = paymentRepository.save(payment);

            // confirm booking and mark seats BOOKED (same transaction as payment insert)
            booking.setBookingStatus(Booking.BookingStatus.CONFIRMED);
            booking.setPaymentStatus(Booking.PaymentStatus.SUCCESS);
            for (BookingSeat bs : booking.getBookingSeats()) {
                bs.getShowSeat().setStatus(ShowSeat.Status.BOOKED);
            }
            bookingRepository.save(booking);
            return toResponse(payment, null);
        } else {
            // record the failed attempt and release the seats BEFORE signalling
            // failure, so the rollback-on-exception does not undo the release
            Payment payment = Payment.builder()
                    .booking(booking).method(method).transactionId(transactionId)
                    .amount(amount).status(Payment.Status.FAILED).build();
            payment = paymentRepository.save(payment);

            booking.setPaymentStatus(Booking.PaymentStatus.FAILED);
            booking.setBookingStatus(Booking.BookingStatus.FAILED);
            for (BookingSeat bs : booking.getBookingSeats()) {
                ShowSeat ss = bs.getShowSeat();
                if (ss.getStatus() == ShowSeat.Status.HELD) {
                    ss.setStatus(ShowSeat.Status.AVAILABLE);
                }
            }
            bookingRepository.save(booking);
            return toResponse(payment, "Payment declined by simulated gateway: " + gatewayResult
                    + ". Seats released. Transaction ID: " + transactionId);
        }
    }

    @Transactional(readOnly = true)
    public PaymentResponse get(Long paymentId) {
        return paymentRepository.findById(paymentId).map(p -> toResponse(p, null))
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found with id " + paymentId));
    }

    @Transactional(readOnly = true)
    public PaymentResponse byBooking(String bookingId) {
        return paymentRepository.findByBookingId(bookingId).map(p -> toResponse(p, null))
                .orElseThrow(() -> new ResourceNotFoundException("No payment found for booking " + bookingId));
    }

    // ---------- simulated gateway ----------

    private String simulateGateway(Payment.Method method, PaymentRequest request) {
        switch (method) {
            case UPI -> {
                String vpa = request.upiVpa();
                if (vpa == null || !vpa.matches("^[\\w.\\-]{2,}@[\\w]{2,}$")) {
                    return "Invalid UPI VPA format (expected name@bank)";
                }
                if (vpa.equalsIgnoreCase("fail@upi")) {
                    return "UPI collect request declined by payer";
                }
                return "SUCCESS";
            }
            case DEBIT_CARD, CREDIT_CARD -> {
                String card = request.cardNumber() == null ? "" : request.cardNumber().replaceAll("\\s", "");
                if (!card.matches("\\d{16}")) return "Card number must be 16 digits";
                if (!luhnValid(card)) return "Card number failed validation";
                if (card.endsWith("0000")) return "Card declined by issuing bank";
                if (request.cardExpiry() == null || !request.cardExpiry().matches("(0[1-9]|1[0-2])/\\d{2}")) {
                    return "Expiry must be in MM/yy format";
                }
                if (isExpiredCard(request.cardExpiry())) return "Card has expired";
                if (request.cardCvv() == null || !request.cardCvv().matches("\\d{3}")) {
                    return "CVV must be 3 digits";
                }
                return "SUCCESS";
            }
            case NET_BANKING -> {
                if (request.bankName() == null || request.bankName().isBlank()) {
                    return "Select a bank for net banking";
                }
                if (request.bankName().equalsIgnoreCase("FAILED BANK")) {
                    return "Bank server unavailable";
                }
                return "SUCCESS";
            }
        }
        return "Unsupported payment method";
    }

    private boolean luhnValid(String number) {
        int sum = 0;
        boolean alt = false;
        for (int i = number.length() - 1; i >= 0; i--) {
            int d = number.charAt(i) - '0';
            if (alt) { d *= 2; if (d > 9) d -= 9; }
            sum += d;
            alt = !alt;
        }
        return sum % 10 == 0;
    }

    private boolean isExpiredCard(String mmYy) {
        int mm = Integer.parseInt(mmYy.substring(0, 2));
        int yy = 2000 + Integer.parseInt(mmYy.substring(3));
        LocalDate expiry = LocalDate.of(yy, mm, 1).plusMonths(1).minusDays(1);
        return expiry.isBefore(LocalDate.now());
    }

    private PaymentResponse toResponse(Payment p, String message) {
        return new PaymentResponse(p.getId(), p.getBooking().getId(), p.getMethod().name(),
                p.getTransactionId(), p.getAmount(), p.getStatus().name(), message);
    }
}
