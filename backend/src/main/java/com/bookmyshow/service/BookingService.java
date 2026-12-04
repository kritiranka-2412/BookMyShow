package com.bookmyshow.service;

import com.bookmyshow.dto.BookingDtos.BookingResponse;
import com.bookmyshow.dto.BookingDtos.CreateBookingRequest;
import com.bookmyshow.entity.*;
import com.bookmyshow.exception.BadRequestException;
import com.bookmyshow.exception.ResourceNotFoundException;
import com.bookmyshow.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final BookingSeatRepository bookingSeatRepository;
    private final ShowSeatRepository showSeatRepository;
    private final ShowRepository showRepository;
    private final PaymentRepository paymentRepository;
    private final UserRepository userRepository;

    private final int holdMinutes;
    private final int maxSeats;

    public BookingService(BookingRepository bookingRepository,
                           BookingSeatRepository bookingSeatRepository,
                           ShowSeatRepository showSeatRepository,
                           ShowRepository showRepository,
                           PaymentRepository paymentRepository,
                           UserRepository userRepository,
                           @Value("${app.booking.hold-minutes}") int holdMinutes,
                           @Value("${app.booking.max-seats}") int maxSeats) {
        this.bookingRepository = bookingRepository;
        this.bookingSeatRepository = bookingSeatRepository;
        this.showSeatRepository = showSeatRepository;
        this.showRepository = showRepository;
        this.paymentRepository = paymentRepository;
        this.userRepository = userRepository;
        this.holdMinutes = holdMinutes;
        this.maxSeats = maxSeats;
    }

    /**
     * Creates a PENDING booking and holds the requested seats.
     * Runs inside a single transaction with pessimistic row locks on the
     * selected show_seats rows, so two concurrent bookings can never take
     * the same seat.
     */
    @Transactional
    public BookingResponse create(String email, CreateBookingRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Show show = showRepository.findById(request.showId())
                .orElseThrow(() -> new ResourceNotFoundException("Show not found with id " + request.showId()));
        if (show.getStatus() != Show.Status.ACTIVE) {
            throw new BadRequestException("This show is cancelled");
        }
        List<Long> ids = request.showSeatIds().stream().distinct().toList();
        if (ids.isEmpty()) throw new BadRequestException("Select at least one seat");
        if (ids.size() > maxSeats) {
            throw new BadRequestException("You can book a maximum of " + maxSeats + " seats at a time");
        }

        // pessimistic lock, ordered by id to avoid deadlocks
        List<Long> sorted = new ArrayList<>(ids);
        Collections.sort(sorted);
        List<ShowSeat> seats = showSeatRepository.findAllByIdIn(sorted);

        if (seats.size() != ids.size()) {
            throw new BadRequestException("One or more selected seats do not exist");
        }
        for (ShowSeat ss : seats) {
            if (!ss.getShow().getId().equals(show.getId())) {
                throw new BadRequestException("Seat does not belong to the selected show");
            }
            if (ss.getStatus() != ShowSeat.Status.AVAILABLE) {
                throw new BadRequestException("Seat is no longer available. Please pick different seats.");
            }
        }

        BigDecimal total = seats.stream().map(ShowSeat::getPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Booking booking = Booking.builder()
                .id(generateBookingId())
                .user(user).show(show)
                .bookingDate(LocalDateTime.now())
                .numberOfSeats(seats.size())
                .totalAmount(total)
                .bookingStatus(Booking.BookingStatus.PENDING)
                .paymentStatus(Booking.PaymentStatus.PENDING)
                .expiresAt(LocalDateTime.now().plusMinutes(holdMinutes))
                .build();

        for (ShowSeat ss : seats) {
            ss.setStatus(ShowSeat.Status.HELD);
            Seat seat = ss.getSeat();
            booking.getBookingSeats().add(BookingSeat.builder()
                    .booking(booking).showSeat(ss)
                    .seatLabel(seat.getSeatRow() + seat.getSeatNumber())
                    .build());
        }
        bookingRepository.save(booking);
        return toResponse(booking);
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> myBookings(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        releaseExpiredHolds();
        return bookingRepository.findByUserIdOrderByBookingDateDesc(user.getId()).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public BookingResponse get(String email, String bookingId) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + bookingId));
        if (!booking.getUser().getId().equals(user.getId()) && user.getRole() != User.Role.ADMIN) {
            throw new BadRequestException("You can only view your own bookings");
        }
        if (booking.getBookingStatus() == Booking.BookingStatus.PENDING && isExpired(booking)) {
            release(booking);
        }
        return toResponse(booking);
    }

    @Transactional
    public BookingResponse cancel(String email, String bookingId) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + bookingId));
        if (!booking.getUser().getId().equals(user.getId()) && user.getRole() != User.Role.ADMIN) {
            throw new BadRequestException("You can only cancel your own bookings");
        }
        if (booking.getBookingStatus() != Booking.BookingStatus.CONFIRMED) {
            throw new BadRequestException("Only confirmed bookings can be cancelled");
        }
        booking.setBookingStatus(Booking.BookingStatus.CANCELLED);
        for (BookingSeat bs : booking.getBookingSeats()) {
            bs.getShowSeat().setStatus(ShowSeat.Status.AVAILABLE);
        }
        bookingRepository.save(booking);
        return toResponse(booking);
    }

    /** Releases expired holds; runs every 60 seconds. */
    @Scheduled(fixedRate = 60000)
    @Transactional
    public void releaseExpiredHolds() {
        List<Booking> expired = bookingRepository.findByBookingStatusAndExpiresAtBefore(
                Booking.BookingStatus.PENDING, LocalDateTime.now());
        for (Booking b : expired) {
            release(b);
        }
    }

    /**
     * Releases a pending booking's seats in an independent transaction so it
     * survives rollback of any caller's transaction (e.g. a failed payment).
     */
    @Transactional(propagation = org.springframework.transaction.annotation.Propagation.REQUIRES_NEW)
    public void release(Booking booking) {
        if (booking.getBookingStatus() != Booking.BookingStatus.PENDING) return;
        booking.setBookingStatus(Booking.BookingStatus.FAILED);
        booking.setPaymentStatus(Booking.PaymentStatus.FAILED);
        for (BookingSeat bs : booking.getBookingSeats()) {
            ShowSeat ss = bs.getShowSeat();
            if (ss.getStatus() == ShowSeat.Status.HELD) {
                ss.setStatus(ShowSeat.Status.AVAILABLE);
            }
        }
        bookingRepository.save(booking);
    }

    public boolean isExpired(Booking booking) {
        return booking.getExpiresAt() != null && booking.getExpiresAt().isBefore(LocalDateTime.now());
    }

    private String generateBookingId() {
        String year = String.valueOf(java.time.Year.now().getValue());
        for (int i = 0; i < 20; i++) {
            String candidate = "BMS-" + year + "-"
                    + String.format("%06d", new Random().nextInt(1000000));
            if (!bookingRepository.existsById(candidate)) return candidate;
        }
        throw new IllegalStateException("Could not allocate a booking id");
    }

    public BookingResponse toResponse(Booking b) {
        List<String> labels = b.getBookingSeats().stream()
                .map(BookingSeat::getSeatLabel).sorted().collect(Collectors.toList());
        String paymentMethod = paymentRepository.findByBookingId(b.getId())
                .map(Payment::getMethod).map(Enum::name).orElse(null);
        // QR payload: booking id (frontend renders it as a QR code)
        String qr = b.getId() + "|" + b.getShow().getMovie().getTitle().replaceAll("\\s+", "-")
                + "|" + labels.size() + "|" + b.getTotalAmount();
        return new BookingResponse(
                b.getId(), b.getUser().getId(), b.getShow().getId(),
                b.getShow().getMovie().getTitle(),
                b.getShow().getTheatre().getName(),
                b.getShow().getScreen().getScreenNumber(),
                b.getShow().getShowDate(), b.getShow().getShowTime(),
                b.getNumberOfSeats(), b.getTotalAmount(),
                b.getBookingStatus().name(), b.getPaymentStatus().name(),
                b.getExpiresAt(), labels, qr);
    }
}
