package com.bookmyshow.service;

import com.bookmyshow.dto.AdminDtos.TheatreRequest;
import com.bookmyshow.dto.BookingDtos.TheatreDto;
import com.bookmyshow.entity.*;
import com.bookmyshow.exception.BadRequestException;
import com.bookmyshow.exception.ResourceNotFoundException;
import com.bookmyshow.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class TheatreService {

    private final TheatreRepository theatreRepository;
    private final ScreenRepository screenRepository;
    private final SeatRepository seatRepository;
    private final ShowRepository showRepository;

    public TheatreService(TheatreRepository theatreRepository, ScreenRepository screenRepository,
                          SeatRepository seatRepository, ShowRepository showRepository) {
        this.theatreRepository = theatreRepository;
        this.screenRepository = screenRepository;
        this.seatRepository = seatRepository;
        this.showRepository = showRepository;
    }

    @Transactional(readOnly = true)
    public List<TheatreDto> all() {
        return theatreRepository.findAll().stream()
                .map(this::toDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<TheatreDto> byCity(String city) {
        return theatreRepository.findByCityIgnoreCaseOrderByName(city).stream()
                .map(this::toDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<String> cities() {
        return theatreRepository.findAll().stream()
                .map(Theatre::getCity).distinct().sorted().collect(Collectors.toList());
    }

    @Transactional
    public TheatreDto create(TheatreRequest request) {
        if (request.name() == null || request.name().isBlank()) {
            throw new BadRequestException("Theatre name is required");
        }
        Theatre theatre = Theatre.builder()
                .name(request.name()).address(request.address())
                .city(request.city()).state(request.state())
                .totalScreens(request.totalScreens())
                .build();
        theatre = theatreRepository.save(theatre);
        // create screens and seats for the requested screen count
        for (int i = 1; i <= request.totalScreens(); i++) {
            Screen screen = Screen.builder()
                    .theatre(theatre).screenNumber(i)
                    .silverRows(3).goldRows(3).platinumRows(3).seatsPerRow(12)
                    .build();
            screen = screenRepository.save(screen);
            generateSeats(screen);
        }
        return toDto(theatre);
    }

    @Transactional
    public TheatreDto update(Long id, TheatreRequest request) {
        Theatre theatre = theatreRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Theatre not found with id " + id));
        theatre.setName(request.name());
        theatre.setAddress(request.address());
        theatre.setCity(request.city());
        theatre.setState(request.state());
        if (request.totalScreens() < theatre.getScreens().size()) {
            throw new BadRequestException("Cannot reduce screens below existing count "
                    + theatre.getScreens().size());
        }
        theatre.setTotalScreens(request.totalScreens());
        // add any new screens
        for (int i = theatre.getScreens().size() + 1; i <= request.totalScreens(); i++) {
            Screen screen = Screen.builder()
                    .theatre(theatre).screenNumber(i)
                    .silverRows(3).goldRows(3).platinumRows(3).seatsPerRow(12)
                    .build();
            screen = screenRepository.save(screen);
            generateSeats(screen);
        }
        theatreRepository.save(theatre);
        return toDto(theatre);
    }

    @Transactional
    public void delete(Long id) {
        Theatre theatre = theatreRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Theatre not found with id " + id));
        theatreRepository.delete(theatre);
    }

    @Transactional
    public void generateSeats(Screen screen) {
        String[] silver = {"A", "B", "C"};
        String[] gold = {"D", "E", "F"};
        String[] platinum = {"G", "H", "I"};
        for (String row : silver) {
            for (int n = 1; n <= screen.getSeatsPerRow(); n++) {
                seatRepository.save(Seat.builder().screen(screen).seatRow(row)
                        .seatNumber(n).category(Seat.Category.SILVER).build());
            }
        }
        for (String row : gold) {
            for (int n = 1; n <= screen.getSeatsPerRow(); n++) {
                seatRepository.save(Seat.builder().screen(screen).seatRow(row)
                        .seatNumber(n).category(Seat.Category.GOLD).build());
            }
        }
        for (String row : platinum) {
            for (int n = 1; n <= screen.getSeatsPerRow(); n++) {
                seatRepository.save(Seat.builder().screen(screen).seatRow(row)
                        .seatNumber(n).category(Seat.Category.PLATINUM).build());
            }
        }
    }

    private TheatreDto toDto(Theatre t) {
        return new TheatreDto(t.getId(), t.getName(), t.getAddress(), t.getCity(),
                t.getState(), t.getTotalScreens());
    }
}
