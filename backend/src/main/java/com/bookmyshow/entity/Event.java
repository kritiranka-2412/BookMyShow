package com.bookmyshow.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "events")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Event {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "event_id")
    private Long id;

    @Column(name = "title", nullable = false, length = 150)
    private String title;

    @Enumerated(EnumType.STRING)
    @Column(name = "category", nullable = false)
    private Category category;

    @Lob
    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "venue", nullable = false)
    private String venue;

    @Column(name = "city", nullable = false)
    private String city;

    @Column(name = "event_date", nullable = false)
    private LocalDate eventDate;

    @Column(name = "price_from", nullable = false)
    private BigDecimal priceFrom;

    @Column(name = "image_url", length = 500)
    private String imageUrl;

    @Column(name = "language", length = 50)
    private String language;

    public enum Category { CONCERT, PLAY, SPORT, STANDUP, FESTIVAL }
}
