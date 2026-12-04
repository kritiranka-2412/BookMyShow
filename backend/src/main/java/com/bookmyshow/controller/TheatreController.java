package com.bookmyshow.controller;

import com.bookmyshow.dto.AdminDtos.TheatreRequest;
import com.bookmyshow.dto.BookingDtos.ScreenDto;
import com.bookmyshow.dto.BookingDtos.TheatreDto;
import com.bookmyshow.dto.BookingDtos.ShowDto;
import com.bookmyshow.service.ShowService;
import com.bookmyshow.service.TheatreService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class TheatreController {

    private final TheatreService theatreService;
    private final ShowService showService;

    public TheatreController(TheatreService theatreService, ShowService showService) {
        this.theatreService = theatreService;
        this.showService = showService;
    }

    @GetMapping("/api/theatres")
    public ResponseEntity<List<TheatreDto>> all() {
        return ResponseEntity.ok(theatreService.all());
    }

    @GetMapping("/api/theatres/city/{city}")
    public ResponseEntity<List<TheatreDto>> byCity(@PathVariable String city) {
        return ResponseEntity.ok(theatreService.byCity(city));
    }

    @GetMapping("/api/cities")
    public ResponseEntity<List<String>> cities() {
        return ResponseEntity.ok(theatreService.cities());
    }

    @GetMapping("/api/theatres/{id}/screens")
    public ResponseEntity<List<ScreenDto>> screens(@PathVariable Long id) {
        return ResponseEntity.ok(showService.screensOfTheatre(id));
    }

    @PostMapping("/api/admin/theatres")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<TheatreDto> create(@Valid @RequestBody TheatreRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(theatreService.create(request));
    }

    @PutMapping("/api/admin/theatres/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<TheatreDto> update(@PathVariable Long id, @Valid @RequestBody TheatreRequest request) {
        return ResponseEntity.ok(theatreService.update(id, request));
    }

    @DeleteMapping("/api/admin/theatres/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        theatreService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
