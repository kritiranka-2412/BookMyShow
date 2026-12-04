package com.bookmyshow.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "screens")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Screen {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "screen_id")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "theatre_id")
    private Theatre theatre;

    @Column(name = "screen_number", nullable = false)
    private Integer screenNumber;

    @Column(name = "silver_rows", nullable = false)
    private Integer silverRows;

    @Column(name = "gold_rows", nullable = false)
    private Integer goldRows;

    @Column(name = "platinum_rows", nullable = false)
    private Integer platinumRows;

    @Column(name = "seats_per_row", nullable = false)
    private Integer seatsPerRow;
}
