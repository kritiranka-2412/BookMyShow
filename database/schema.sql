-- =============================================================
-- BookMyShow Clone - Database Schema (MySQL 8.0)
-- Run: mysql -u root -p < schema.sql
-- =============================================================
DROP DATABASE IF EXISTS bookmyshow_db;
CREATE DATABASE bookmyshow_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE bookmyshow_db;

-- 1. Users -----------------------------------------------------
CREATE TABLE users (
    user_id       INT AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(100)  NOT NULL,
    email         VARCHAR(150)  NOT NULL UNIQUE,
    password_hash VARCHAR(100)  NOT NULL,
    phone         VARCHAR(15),
    role          ENUM('USER','ADMIN') NOT NULL DEFAULT 'USER',
    created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (role IN ('USER','ADMIN'))
) ENGINE=InnoDB;

-- 2. Theatres ---------------------------------------------------
CREATE TABLE theatres (
    theatre_id    INT AUTO_INCREMENT PRIMARY KEY,
    theatre_name  VARCHAR(120) NOT NULL,
    address       VARCHAR(255) NOT NULL,
    city          VARCHAR(80)  NOT NULL,
    state         VARCHAR(80)  NOT NULL,
    total_screens INT NOT NULL DEFAULT 1,
    CHECK (total_screens > 0),
    INDEX idx_theatre_city (city)
) ENGINE=InnoDB;

-- 3. Screens ----------------------------------------------------
CREATE TABLE screens (
    screen_id    INT AUTO_INCREMENT PRIMARY KEY,
    theatre_id   INT NOT NULL,
    screen_number INT NOT NULL,
    silver_rows  INT NOT NULL DEFAULT 3,   -- rows A-C
    gold_rows    INT NOT NULL DEFAULT 3,   -- rows D-F
    platinum_rows INT NOT NULL DEFAULT 3,  -- rows G-I
    seats_per_row INT NOT NULL DEFAULT 12,
    UNIQUE KEY uk_theatre_screen (theatre_id, screen_number),
    FOREIGN KEY (theatre_id) REFERENCES theatres(theatre_id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 4. Seats (physical seats of each screen) ----------------------
CREATE TABLE seats (
    seat_id     INT AUTO_INCREMENT PRIMARY KEY,
    screen_id   INT NOT NULL,
    seat_row    CHAR(1) NOT NULL,
    seat_number INT NOT NULL,
    category    ENUM('SILVER','GOLD','PLATINUM') NOT NULL,
    UNIQUE KEY uk_screen_seat (screen_id, seat_row, seat_number),
    FOREIGN KEY (screen_id) REFERENCES screens(screen_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CHECK (seat_number BETWEEN 1 AND 30)
) ENGINE=InnoDB;

-- 5. Genres ------------------------------------------------------
CREATE TABLE genres (
    genre_id INT AUTO_INCREMENT PRIMARY KEY,
    name     VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB;

-- 6. Movies ------------------------------------------------------
CREATE TABLE movies (
    movie_id     INT AUTO_INCREMENT PRIMARY KEY,
    title        VARCHAR(150) NOT NULL,
    description  TEXT NOT NULL,
    duration     INT NOT NULL,               -- minutes
    release_date DATE NOT NULL,
    certificate  ENUM('U','UA','A','U/A 16+') NOT NULL DEFAULT 'U',
    rating       DECIMAL(3,1) NOT NULL DEFAULT 0.0,
    poster_url   VARCHAR(500),
    trailer_url  VARCHAR(500),
    language     VARCHAR(50) NOT NULL,
    status       ENUM('NOW_SHOWING','UPCOMING','ARCHIVED') NOT NULL DEFAULT 'NOW_SHOWING',
    CHECK (rating BETWEEN 0 AND 10),
    CHECK (duration BETWEEN 30 AND 300),
    FULLTEXT KEY ft_movie_search (title, description)
) ENGINE=InnoDB;

CREATE TABLE movie_genres (
    movie_id INT NOT NULL,
    genre_id INT NOT NULL,
    PRIMARY KEY (movie_id, genre_id),
    FOREIGN KEY (movie_id) REFERENCES movies(movie_id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (genre_id) REFERENCES genres(genre_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 7. Movie Cast & Crew ------------------------------------------
CREATE TABLE movie_cast (
    cast_id   INT AUTO_INCREMENT PRIMARY KEY,
    movie_id  INT NOT NULL,
    person_name VARCHAR(100) NOT NULL,
    role      ENUM('ACTOR','DIRECTOR','PRODUCER','MUSIC','WRITER') NOT NULL DEFAULT 'ACTOR',
    character_name VARCHAR(100),
    photo_url VARCHAR(500),
    FOREIGN KEY (movie_id) REFERENCES movies(movie_id) ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX idx_cast_movie (movie_id)
) ENGINE=InnoDB;

-- 8. Events (concerts, plays, sports) ----------------------------
CREATE TABLE events (
    event_id   INT AUTO_INCREMENT PRIMARY KEY,
    title      VARCHAR(150) NOT NULL,
    category   ENUM('CONCERT','PLAY','SPORT','STANDUP','FESTIVAL') NOT NULL,
    description TEXT,
    venue      VARCHAR(200) NOT NULL,
    city       VARCHAR(80) NOT NULL,
    event_date DATE NOT NULL,
    price_from DECIMAL(10,2) NOT NULL,
    image_url  VARCHAR(500),
    language   VARCHAR(50),
    INDEX idx_event_city (city)
) ENGINE=InnoDB;

-- 9. Shows -------------------------------------------------------
CREATE TABLE shows (
    show_id      INT AUTO_INCREMENT PRIMARY KEY,
    movie_id     INT NOT NULL,
    theatre_id   INT NOT NULL,
    screen_id    INT NOT NULL,
    show_date    DATE NOT NULL,
    show_time    TIME NOT NULL,
    ticket_price DECIMAL(10,2) NOT NULL,
    status       ENUM('ACTIVE','CANCELLED') NOT NULL DEFAULT 'ACTIVE',
    UNIQUE KEY uk_show_slot (screen_id, show_date, show_time),
    FOREIGN KEY (movie_id) REFERENCES movies(movie_id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (theatre_id) REFERENCES theatres(theatre_id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (screen_id) REFERENCES screens(screen_id) ON DELETE CASCADE ON UPDATE CASCADE,
    CHECK (ticket_price > 0),
    INDEX idx_show_movie (movie_id, show_date)
) ENGINE=InnoDB;

-- 10. Show Seats (per-show availability) -------------------------
CREATE TABLE show_seats (
    show_seat_id INT AUTO_INCREMENT PRIMARY KEY,
    show_id      INT NOT NULL,
    seat_id      INT NOT NULL,
    status       ENUM('AVAILABLE','HELD','BOOKED') NOT NULL DEFAULT 'AVAILABLE',
    price        DECIMAL(10,2) NOT NULL,
    version      INT NOT NULL DEFAULT 0,      -- optimistic locking
    UNIQUE KEY uk_show_seat (show_id, seat_id),
    FOREIGN KEY (show_id) REFERENCES shows(show_id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (seat_id) REFERENCES seats(seat_id) ON DELETE CASCADE ON UPDATE CASCADE,
    CHECK (price > 0),
    INDEX idx_show_seat_status (show_id, status)
) ENGINE=InnoDB;

-- 11. Bookings ---------------------------------------------------
CREATE TABLE bookings (
    booking_id    VARCHAR(20) PRIMARY KEY,     -- e.g. BMS-2026-000123
    user_id       INT NOT NULL,
    show_id       INT NOT NULL,
    booking_date  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    number_of_seats INT NOT NULL,
    total_amount  DECIMAL(10,2) NOT NULL,
    booking_status ENUM('PENDING','CONFIRMED','CANCELLED','FAILED') NOT NULL DEFAULT 'PENDING',
    payment_status ENUM('PENDING','SUCCESS','FAILED') NOT NULL DEFAULT 'PENDING',
    expires_at    DATETIME,                    -- pending-payment hold expiry
    CHECK (number_of_seats BETWEEN 1 AND 10),
    CHECK (total_amount >= 0),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (show_id) REFERENCES shows(show_id) ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX idx_booking_user (user_id, booking_status)
) ENGINE=InnoDB;

-- 12. Booking Seats ----------------------------------------------
CREATE TABLE booking_seats (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    booking_id   VARCHAR(20) NOT NULL,
    show_seat_id INT NOT NULL,
    seat_label   VARCHAR(10) NOT NULL,
    UNIQUE KEY uk_booking_seat (booking_id, show_seat_id),
    FOREIGN KEY (booking_id) REFERENCES bookings(booking_id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (show_seat_id) REFERENCES show_seats(show_seat_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 13. Payments ----------------------------------------------------
CREATE TABLE payments (
    payment_id      INT AUTO_INCREMENT PRIMARY KEY,
    booking_id      VARCHAR(20) NOT NULL,
    method          ENUM('UPI','DEBIT_CARD','CREDIT_CARD','NET_BANKING') NOT NULL,
    transaction_id  VARCHAR(40) NOT NULL UNIQUE,
    amount          DECIMAL(10,2) NOT NULL,
    status          ENUM('PENDING','SUCCESS','FAILED') NOT NULL DEFAULT 'PENDING',
    created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(booking_id) ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX idx_payment_status (status)
) ENGINE=InnoDB;

-- 14. Reviews -----------------------------------------------------
CREATE TABLE reviews (
    review_id  INT AUTO_INCREMENT PRIMARY KEY,
    user_id    INT NOT NULL,
    movie_id   INT NOT NULL,
    rating     INT NOT NULL,
    comment    VARCHAR(1000),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_user_movie_review (user_id, movie_id),
    CHECK (rating BETWEEN 1 AND 5),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (movie_id) REFERENCES movies(movie_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- Dedicated application user (created by root once)
-- '%' host allows connections from other containers (Docker/K8s);
-- for pure local use, 'localhost' is enough.
CREATE USER IF NOT EXISTS 'bms_user'@'localhost' IDENTIFIED BY 'BmsUser@2026';
CREATE USER IF NOT EXISTS 'bms_user'@'127.0.0.1' IDENTIFIED BY 'BmsUser@2026';
CREATE USER IF NOT EXISTS 'bms_user'@'%' IDENTIFIED BY 'BmsUser@2026';
GRANT ALL PRIVILEGES ON bookmyshow_db.* TO 'bms_user'@'localhost';
GRANT ALL PRIVILEGES ON bookmyshow_db.* TO 'bms_user'@'127.0.0.1';
GRANT ALL PRIVILEGES ON bookmyshow_db.* TO 'bms_user'@'%';
FLUSH PRIVILEGES;
