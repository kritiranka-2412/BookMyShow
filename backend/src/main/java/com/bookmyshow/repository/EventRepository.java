package com.bookmyshow.repository;

import com.bookmyshow.entity.Event;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface EventRepository extends JpaRepository<Event, Long> {
    List<Event> findByCityIgnoreCaseAndEventDateGreaterThanEqualOrderByEventDateAsc(String city, LocalDate date);
    List<Event> findByCategoryAndEventDateGreaterThanEqual(Event.Category category, LocalDate date);
    List<Event> findByEventDateGreaterThanEqualOrderByEventDateAsc(LocalDate date);
    List<Event> findByTitleContainingIgnoreCase(String title);
}
