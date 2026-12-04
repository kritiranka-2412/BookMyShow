package com.bookmyshow.service;

import com.bookmyshow.dto.AdminDtos.EventRequest;
import com.bookmyshow.entity.Event;
import com.bookmyshow.exception.ResourceNotFoundException;
import com.bookmyshow.repository.EventRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class EventService {

    private final EventRepository eventRepository;

    public EventService(EventRepository eventRepository) {
        this.eventRepository = eventRepository;
    }

    @Transactional(readOnly = true)
    public List<Event> upComing(String city, String category) {
        LocalDate today = LocalDate.now();
        List<Event> events;
        if (city != null && !city.isBlank()) {
            events = eventRepository.findByCityIgnoreCaseAndEventDateGreaterThanEqualOrderByEventDateAsc(city, today);
        } else {
            events = eventRepository.findByEventDateGreaterThanEqualOrderByEventDateAsc(today);
        }
        if (category != null && !category.isBlank()) {
            Event.Category cat = Event.Category.valueOf(category.toUpperCase());
            events = events.stream().filter(e -> e.getCategory() == cat).collect(Collectors.toList());
        }
        return events;
    }

    @Transactional(readOnly = true)
    public Event get(Long id) {
        return eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with id " + id));
    }

    @Transactional
    public Event create(EventRequest request) {
        return eventRepository.save(Event.builder()
                .title(request.title())
                .category(Event.Category.valueOf(request.category()))
                .description(request.description())
                .venue(request.venue()).city(request.city())
                .eventDate(request.eventDate()).priceFrom(request.priceFrom())
                .imageUrl(request.imageUrl()).language(request.language())
                .build());
    }

    @Transactional
    public void delete(Long id) {
        if (!eventRepository.existsById(id)) {
            throw new ResourceNotFoundException("Event not found with id " + id);
        }
        eventRepository.deleteById(id);
    }
}
