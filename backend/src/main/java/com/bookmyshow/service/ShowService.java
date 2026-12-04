package com.bookmyshow.service;

import com.bookmyshow.dto.AdminDtos.ShowRequest;
import com.bookmyshow.dto.AdminDtos.ShowUpdateRequest;
import com.bookmyshow.dto.BookingDtos.ScreenDto;
import com.bookmyshow.dto.BookingDtos.SeatDto;
import com.bookmyshow.dto.BookingDtos.ShowDto;
import com.bookmyshow.entity.*;
import com.bookmyshow.exception.BadRequestException;
import com.bookmyshow.exception.ResourceNotFoundException;
import com.bookmyshow.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ShowService {

    private final ShowRepository showRepository;
    private final ShowSeatRepository showSeatRepository;
    private final MovieRepository movieRepository;
    private final TheatreRepository theatreRepository;
    private final ScreenRepository screenRepository;
    private final SeatRepository seatRepository;

    public ShowService(ShowRepository showRepository, ShowSeatRepository showSeatRepository,
                       MovieRepository movieRepository, TheatreRepository theatreRepository,
                       ScreenRepository screenRepository, SeatRepository seatRepository) {
        this.showRepository = showRepository;
        this.showSeatRepository = showSeatRepository;
        this.movieRepository = movieRepository;
        this.theatreRepository = theatreRepository;
        this.screenRepository = screenRepository;
        this.seatRepository = seatRepository;
    }

    @Transactional
    public List<ShowDto> byMovieAdmin() {
        return showRepository.findAll().stream()
                .filter(s -> s.getStatus() == Show.Status.ACTIVE)
                .sorted((a, b) -> a.getShowDate().equals(b.getShowDate())
                        ? a.getShowTime().compareTo(b.getShowTime())
                        : a.getShowDate().compareTo(b.getShowDate()))
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public List<ShowDto> byMovie(Long movieId, String city) {        LocalDate today = LocalDate.now();
        List<Show> shows;
        if (city != null && !city.isBlank()) {
            shows = showRepository.findByMovieIdAndTheatre_CityIgnoreCaseAndStatusAndShowDateGreaterThanEqual(
                    movieId, city, Show.Status.ACTIVE, today);
        } else {
            shows = showRepository.findByMovieIdAndStatusAndShowDateGreaterThanEqualOrderByShowDateAscShowTimeAsc(
                    movieId, Show.Status.ACTIVE, today);
        }
        return shows.stream().map(this::toDto).collect(Collectors.toList());
    }

    @Transactional
    public List<SeatDto> seatMap(Long showId) {
        Show show = getShow(showId);
        Map<Long, Seat> seats = seatRepository.findByScreenId(show.getScreen().getId()).stream()
                .collect(Collectors.toMap(Seat::getId, s -> s));
        return showSeatRepository
                .findByShowIdOrderBySeat_SeatRowAscSeat_SeatNumberAsc(showId)
                .stream()
                .map(ss -> {
                    Seat seat = seats.get(ss.getSeat().getId());
                    return new SeatDto(ss.getId(), seat.getSeatRow(), seat.getSeatNumber(),
                            seat.getLabel(), seat.getCategory().name(), ss.getStatus().name(), ss.getPrice());
                })
                .collect(Collectors.toList());
    }

    @Transactional
    public ShowDto create(ShowRequest request) {
        Movie movie = movieRepository.findById(request.movieId())
                .orElseThrow(() -> new ResourceNotFoundException("Movie not found: " + request.movieId()));
        Theatre theatre = theatreRepository.findById(request.theatreId())
                .orElseThrow(() -> new ResourceNotFoundException("Theatre not found: " + request.theatreId()));
        Screen screen = screenRepository.findById(request.screenId())
                .orElseThrow(() -> new ResourceNotFoundException("Screen not found: " + request.screenId()));
        if (!screen.getTheatre().getId().equals(theatre.getId())) {
            throw new BadRequestException("Screen does not belong to the selected theatre");
        }
        if (showRepository.existsByScreenIdAndShowDateAndShowTime(
                screen.getId(), request.showDate(), request.showTime())) {
            throw new BadRequestException("A show already exists for this screen at that date and time");
        }
        if (request.showDate().isBefore(LocalDate.now())) {
            throw new BadRequestException("Show date cannot be in the past");
        }
        Show show = Show.builder()
                .movie(movie).theatre(theatre).screen(screen)
                .showDate(request.showDate()).showTime(request.showTime())
                .ticketPrice(request.ticketPrice()).status(Show.Status.ACTIVE)
                .build();
        show = showRepository.save(show);

        // materialise show seats with category pricing
        List<Seat> seats = seatRepository.findByScreenId(screen.getId());
        for (Seat seat : seats) {
            BigDecimal mult = switch (seat.getCategory()) {
                case SILVER -> new BigDecimal("0.75");
                case GOLD -> BigDecimal.ONE;
                case PLATINUM -> new BigDecimal("1.35");
            };
            BigDecimal price = request.ticketPrice().multiply(mult).setScale(0, RoundingMode.HALF_UP);
            showSeatRepository.save(ShowSeat.builder()
                    .show(show).seat(seat).status(ShowSeat.Status.AVAILABLE)
                    .price(price).build());
        }
        return toDto(show);
    }

    @Transactional
    public ShowDto update(Long showId, ShowUpdateRequest request) {
        Show show = getShow(showId);
        if (request.showDate() != null) show.setShowDate(request.showDate());
        if (request.showTime() != null) show.setShowTime(request.showTime());
        if (request.ticketPrice() != null) {
            show.setTicketPrice(request.ticketPrice());
            // reprice unbooked seats
            for (ShowSeat ss : showSeatRepository.findByShowId(showId)) {
                if (ss.getStatus() == ShowSeat.Status.AVAILABLE) {
                    BigDecimal mult = switch (ss.getSeat().getCategory()) {
                        case SILVER -> new BigDecimal("0.75");
                        case GOLD -> BigDecimal.ONE;
                        case PLATINUM -> new BigDecimal("1.35");
                    };
                    ss.setPrice(request.ticketPrice().multiply(mult).setScale(0, RoundingMode.HALF_UP));
                }
            }
        }
        showRepository.save(show);
        return toDto(show);
    }

    @Transactional
    public void delete(Long showId) {
        Show show = getShow(showId);
        showSeatRepository.deleteByShowId(showId);
        showRepository.delete(show);
    }

    @Transactional(readOnly = true)
    public List<ScreenDto> screensOfTheatre(Long theatreId) {
        return screenRepository.findByTheatreId(theatreId).stream()
                .map(s -> new ScreenDto(s.getId(), s.getScreenNumber(),
                        (s.getSilverRows() + s.getGoldRows() + s.getPlatinumRows()) * s.getSeatsPerRow()))
                .collect(Collectors.toList());
    }

    public Show getShow(Long showId) {
        return showRepository.findById(showId)
                .orElseThrow(() -> new ResourceNotFoundException("Show not found with id " + showId));
    }

    public ShowDto toDto(Show s) {
        return new ShowDto(s.getId(), s.getMovie().getId(), s.getMovie().getTitle(),
                s.getTheatre().getId(), s.getTheatre().getName(),
                s.getScreen().getId(), s.getScreen().getScreenNumber(),
                s.getShowDate(), s.getShowTime(), s.getTicketPrice(), s.getStatus().name());
    }
}
