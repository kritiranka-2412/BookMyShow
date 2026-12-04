package com.bookmyshow.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "movie_cast")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class MovieCast {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "cast_id")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "movie_id")
    private Movie movie;

    @Column(name = "person_name", nullable = false, length = 100)
    private String personName;

    @Enumerated(EnumType.STRING)
    @Column(name = "role", nullable = false)
    private CrewRole role;

    @Column(name = "character_name", length = 100)
    private String characterName;

    @Column(name = "photo_url", length = 500)
    private String photoUrl;

    public enum CrewRole { ACTOR, DIRECTOR, PRODUCER, MUSIC, WRITER }
}
