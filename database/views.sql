-- =============================================================
-- Views (run after schema.sql and data.sql)
-- =============================================================
USE bookmyshow_db;

-- Rich movie listing: movie + aggregated genres + cast count + avg review
CREATE OR REPLACE VIEW MovieDetailsView AS
SELECT m.movie_id, m.title, m.description, m.duration, m.release_date,
       m.certificate, m.rating, m.language, m.status, m.poster_url,
       GROUP_CONCAT(DISTINCT g.name ORDER BY g.name SEPARATOR ', ') AS genres,
       COUNT(DISTINCT mc.cast_id) AS cast_members,
       ROUND(AVG(r.rating), 1) AS avg_user_rating,
       COUNT(DISTINCT s.show_id)  AS active_shows
FROM movies m
LEFT JOIN movie_genres mg ON mg.movie_id = m.movie_id
LEFT JOIN genres g        ON g.genre_id = mg.genre_id
LEFT JOIN movie_cast mc   ON mc.movie_id = m.movie_id
LEFT JOIN reviews r       ON r.movie_id = m.movie_id
LEFT JOIN shows s         ON s.movie_id = m.movie_id AND s.status = 'ACTIVE'
GROUP BY m.movie_id;

-- Shows that still have available seats
CREATE OR REPLACE VIEW AvailableShowsView AS
SELECT sh.show_id, mo.title AS movie, t.theatre_name, t.city, sc.screen_number,
       sh.show_date, sh.show_time, sh.ticket_price,
       COUNT(CASE WHEN ss.status = 'AVAILABLE' THEN 1 END) AS available_seats
FROM shows sh
JOIN movies   mo ON mo.movie_id  = sh.movie_id
JOIN theatres t  ON t.theatre_id = sh.theatre_id
JOIN screens  sc ON sc.screen_id = sh.screen_id
LEFT JOIN show_seats ss ON ss.show_id = sh.show_id
WHERE sh.status = 'ACTIVE'
GROUP BY sh.show_id, mo.title, t.theatre_name, t.city, sc.screen_number,
         sh.show_date, sh.show_time, sh.ticket_price;

-- Full booking details for users/admin
CREATE OR REPLACE VIEW BookingDetailsView AS
SELECT b.booking_id, u.name AS user_name, u.email, m.title AS movie,
       t.theatre_name, t.city, sc.screen_number, s.show_date, s.show_time,
       b.number_of_seats, b.total_amount, b.booking_status, b.payment_status,
       GROUP_CONCAT(bs.seat_label ORDER BY bs.seat_label SEPARATOR ', ') AS seats,
       p.method AS payment_method, p.transaction_id, p.status AS payment_status_detail
FROM bookings b
JOIN users    u  ON u.user_id  = b.user_id
JOIN shows    s  ON s.show_id  = b.show_id
JOIN movies   m  ON m.movie_id = s.movie_id
JOIN theatres t  ON t.theatre_id = s.theatre_id
JOIN screens  sc  ON sc.screen_id = s.screen_id
LEFT JOIN booking_seats bs ON bs.booking_id = b.booking_id
LEFT JOIN payments p      ON p.booking_id  = b.booking_id AND p.status = 'SUCCESS'
GROUP BY b.booking_id, u.name, u.email, m.title, t.theatre_name, t.city,
         sc.screen_number, s.show_date, s.show_time, b.number_of_seats,
         b.total_amount, b.booking_status, b.payment_status, p.method, p.transaction_id, p.status;

-- Revenue per theatre from CONFIRMED bookings
CREATE OR REPLACE VIEW TheatreRevenueView AS
SELECT t.theatre_id, t.theatre_name, t.city,
       COUNT(DISTINCT b.booking_id) AS confirmed_bookings,
       COALESCE(SUM(b.total_amount), 0) AS total_revenue
FROM theatres t
LEFT JOIN shows s ON s.theatre_id = t.theatre_id
LEFT JOIN bookings b ON b.show_id = s.show_id AND b.booking_status = 'CONFIRMED'
GROUP BY t.theatre_id, t.theatre_name, t.city;
