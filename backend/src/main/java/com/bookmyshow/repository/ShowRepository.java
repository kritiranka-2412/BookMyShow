package com.bookmyshow.repository;

import com.bookmyshow.entity.Show;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface ShowRepository extends JpaRepository<Show, Long> {
    List<Show> findByMovieIdAndStatusAndShowDateGreaterThanEqualOrderByShowDateAscShowTimeAsc(
            Long movieId, Show.Status status, LocalDate date);
    List<Show> findByMovieIdAndTheatre_CityIgnoreCaseAndStatusAndShowDateGreaterThanEqual(
            Long movieId, String city, Show.Status status, LocalDate date);
    List<Show> findByMovieIdAndStatusOrderByShowDateAscShowTimeAsc(Long movieId, Show.Status status);
    List<Show> findByTheatreIdAndShowDate(Long theatreId, LocalDate date);
    boolean existsByScreenIdAndShowDateAndShowTime(Long screenId, LocalDate date,
            java.time.LocalTime time);
}
