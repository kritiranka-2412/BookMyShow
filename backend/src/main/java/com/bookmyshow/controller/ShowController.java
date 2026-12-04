package com.bookmyshow.controller;

import com.bookmyshow.dto.BookingDtos.SeatDto;
import com.bookmyshow.dto.BookingDtos.ShowDto;
import com.bookmyshow.service.ShowService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/shows")
public class ShowController {

    private final ShowService showService;

    public ShowController(ShowService showService) {
        this.showService = showService;
    }

    @GetMapping("/movie/{movieId}")
    public ResponseEntity<Map<String, Object>> byMovie(@PathVariable Long movieId,
                                                        @RequestParam(required = false) String city) {
        List<ShowDto> shows = showService.byMovie(movieId, city);
        return ResponseEntity.ok(Map.of("shows", shows));
    }

    @GetMapping("/{showId}/seats")
    public ResponseEntity<Map<String, Object>> seats(@PathVariable Long showId) {
        return ResponseEntity.ok(Map.of("seats", showService.seatMap(showId)));
    }
}
