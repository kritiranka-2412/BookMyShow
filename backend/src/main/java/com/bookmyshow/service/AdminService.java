package com.bookmyshow.service;

import com.bookmyshow.dto.AdminDtos.DashboardStats;
import com.bookmyshow.dto.AdminDtos.MovieStats;
import com.bookmyshow.dto.BookingDtos.BookingResponse;
import com.bookmyshow.entity.*;
import com.bookmyshow.exception.ResourceNotFoundException;
import com.bookmyshow.repository.*;
import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final MovieRepository movieRepository;
    private final TheatreRepository theatreRepository;
    private final ShowRepository showRepository;
    private final BookingRepository bookingRepository;
    private final ShowSeatRepository showSeatRepository;
    private final BookingService bookingService;
    private final EntityManager entityManager;

    public AdminService(UserRepository userRepository, MovieRepository movieRepository,
                        TheatreRepository theatreRepository, ShowRepository showRepository,
                        BookingRepository bookingRepository, ShowSeatRepository showSeatRepository,
                        BookingService bookingService, EntityManager entityManager) {
        this.userRepository = userRepository;
        this.movieRepository = movieRepository;
        this.theatreRepository = theatreRepository;
        this.showRepository = showRepository;
        this.bookingRepository = bookingRepository;
        this.showSeatRepository = showSeatRepository;
        this.bookingService = bookingService;
        this.entityManager = entityManager;
    }

    @Transactional(readOnly = true)
    public DashboardStats dashboard() {
        long totalShows = showRepository.count();
        long totalSeats = showSeatRepository.count();
        long booked = entityManager.createQuery(
                "SELECT COUNT(ss) FROM ShowSeat ss WHERE ss.status = 'BOOKED'", Long.class)
                .getSingleResult();

        @SuppressWarnings("unchecked")
        List<Object[]> rows = entityManager.createQuery(
                "SELECT b.show.movie.id, b.show.movie.title, COUNT(b), SUM(b.totalAmount) " +
                "FROM Booking b WHERE b.bookingStatus = 'CONFIRMED' " +
                "GROUP BY b.show.movie.id, b.show.movie.title ORDER BY SUM(b.totalAmount) DESC")
                .setMaxResults(5).getResultList();

        List<MovieStats> topMovies = rows.stream()
                .map(r -> new MovieStats((Long) r[0], (String) r[1],
                        (Long) r[2], (BigDecimal) r[3]))
                .collect(Collectors.toList());

        double occupancy = totalShows == 0 ? 0 : (double) booked / (totalSeats * 1.0) * 100.0;

        return new DashboardStats(
                userRepository.count(),
                movieRepository.count(),
                theatreRepository.count(),
                totalShows,
                bookingRepository.count(),
                bookingRepository.countConfirmed(),
                bookingRepository.totalRevenue(),
                Math.round(occupancy * 10) / 10.0,
                topMovies);
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> allBookings() {
        bookingService.releaseExpiredHolds();
        return bookingRepository.findAll().stream()
                .sorted((a, b) -> b.getBookingDate().compareTo(a.getBookingDate()))
                .map(bookingService::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public BookingResponse adminCancel(String bookingId) {
        // lookup the owner's email is not needed; reuse cancel logic directly
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + bookingId));
        if (booking.getBookingStatus() != Booking.BookingStatus.CONFIRMED) {
            throw new ResourceNotFoundException("Only confirmed bookings can be cancelled");
        }
        booking.setBookingStatus(Booking.BookingStatus.CANCELLED);
        for (BookingSeat bs : booking.getBookingSeats()) {
            bs.getShowSeat().setStatus(ShowSeat.Status.AVAILABLE);
        }
        bookingRepository.save(booking);
        return bookingService.toResponse(booking);
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> bookingsOfUser(Long userId) {
        return bookingRepository.findByUserIdOrderByBookingDateDesc(userId).stream()
                .map(bookingService::toResponse)
                .collect(Collectors.toList());
    }
}
