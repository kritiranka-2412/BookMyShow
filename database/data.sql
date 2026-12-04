-- =============================================================
-- Sample Data (run after schema.sql, before views.sql)
-- MySQL 8.0 required (recursive CTEs are used)
-- =============================================================
USE bookmyshow_db;

-- ---------- Genres ----------
INSERT INTO genres (name) VALUES
('Action'),('Adventure'),('Comedy'),('Drama'),('Sci-Fi'),('Thriller'),
('Romance'),('Horror'),('Animation'),('Crime'),('Musical'),('Biography');

-- ---------- Users (passwords: user123 / admin123) ----------
INSERT INTO users (name, email, password_hash, phone, role) VALUES
('Aarav Sharma',  'aarav@example.com',  '$2a$10$WtVshredL.s0kOvBO1nNl..qP3bFeAn.ywUxYFhAOScO1gKbUuZiK',  '9810011111', 'USER'),
('Priya Menon',   'priya@example.com',  '$2a$10$WtVshredL.s0kOvBO1nNl..qP3bFeAn.ywUxYFhAOScO1gKbUuZiK',  '9810022222', 'USER'),
('Rahul Verma',   'rahul@example.com',  '$2a$10$WtVshredL.s0kOvBO1nNl..qP3bFeAn.ywUxYFhAOScO1gKbUuZiK',  '9810033333', 'USER'),
('Sneha Iyer',    'sneha@example.com',  '$2a$10$WtVshredL.s0kOvBO1nNl..qP3bFeAn.ywUxYFhAOScO1gKbUuZiK',  '9810044444', 'USER'),
('System Admin',  'admin@bookmyshow.com','$2a$10$Dn.RhWzDRKdsNwT9VHLYvOoFPKkYJUR2lWgcyJMYhgoWLikl1AuEO', '9800000000', 'ADMIN');

-- ---------- Theatres (5, across 3 cities) ----------
INSERT INTO theatres (theatre_name, address, city, state, total_screens) VALUES
('PVR Cinemas Phoenix Mall',    'Phoenix Marketcity, Kurla West', 'Mumbai',  'Maharashtra', 4),
('INOX Nariman Point',          'Nariman Point, Marine Drive',    'Mumbai',  'Maharashtra', 3),
('Cinepolis Fun Republic',      'Andheri West Link Road',         'Mumbai',  'Maharashtra', 2),
('PVR Select Citywalk',         'Select Citywalk, Saket',         'Delhi',   'Delhi',      3),
('INOX Nehru Place',            'Nehru Place District Centre',    'Delhi',   'Delhi',      2);

-- ---------- Screens ----------
INSERT INTO screens (theatre_id, screen_number, silver_rows, gold_rows, platinum_rows, seats_per_row) VALUES
(1,1,3,3,3,12),(1,2,3,3,3,12),(1,3,3,3,3,12),(1,4,2,3,2,12),
(2,1,3,3,3,12),(2,2,3,3,3,12),(2,3,2,3,2,12),
(3,1,3,3,3,12),(3,2,3,3,3,12),
(4,1,3,3,3,12),(4,2,3,3,3,12),(4,3,2,3,2,12),
(5,1,3,3,3,12),(5,2,2,3,2,12);

-- ---------- Seats (A-C SILVER, D-F GOLD, G-I PLATINUM, 12 per row) ----------
INSERT INTO seats (screen_id, seat_row, seat_number, category)
SELECT sc.screen_id, r.letter, n.n,
       CASE WHEN r.letter BETWEEN 'A' AND 'C' THEN 'SILVER'
            WHEN r.letter BETWEEN 'D' AND 'F' THEN 'GOLD'
            ELSE 'PLATINUM' END
FROM screens sc
JOIN (SELECT 'A' letter UNION SELECT 'B' UNION SELECT 'C' UNION SELECT 'D'
      UNION SELECT 'E' UNION SELECT 'F' UNION SELECT 'G' UNION SELECT 'H'
      UNION SELECT 'I') r
JOIN (WITH RECURSIVE nums AS (SELECT 1 n UNION ALL SELECT n+1 FROM nums WHERE n < 12)
      SELECT n FROM nums) n;

-- ---------- Movies (15) ----------
INSERT INTO movies (title, description, duration, release_date, certificate, rating, poster_url, trailer_url, language, status) VALUES
('Interstellar Odyssey','A team of astronauts travels through a wormhole to find humanity a new home.',169,'2026-11-13','UA',9.1,'https://picsum.photos/seed/interst/300/450','https://www.youtube.com/embed/zSWdZVtXT7E','English','NOW_SHOWING'),
('Shaitaan Nights','A gripping supernatural thriller where a family holiday turns into a nightmare.',142,'2026-11-07','UA',8.2,'https://picsum.photos/seed/shaitaan/300/450','https://www.youtube.com/embed/zSWdZVtXT7E','Hindi','NOW_SHOWING'),
('Kalki: The Last Warrior','A dystopian epic about the final avatar who rises to save the world.',181,'2026-11-21','UA',8.6,'https://picsum.photos/seed/kalki/300/450','https://www.youtube.com/embed/zSWdZVtXT7E','Telugu','NOW_SHOWING'),
('Laapata Ladies','Two brides get swapped on a train journey, unfolding a comedy of errors.',122,'2026-10-02','U',8.8,'https://picsum.photos/seed/laapata/300/450','https://www.youtube.com/embed/zSWdZVtXT7E','Hindi','NOW_SHOWING'),
('Deadpool & Wolverine','The merc with a mouth teams up with the adamantium clawed mutant.',128,'2026-10-18','A',8.4,'https://picsum.photos/seed/dpool/300/450','https://www.youtube.com/embed/zSWdZVtXT7E','English','NOW_SHOWING'),
('Kantara: Chapter 2','A tribal warrior fights to protect his forest and his people from dark forces.',148,'2026-11-28','UA',8.5,'https://picsum.photos/seed/kantara/300/450','https://www.youtube.com/embed/zSWdZVtXT7E','Kannada','NOW_SHOWING'),
('Munjha: The Haunting','A horror comedy about a vengeful spirit haunting a family mansion.',135,'2026-09-20','UA',7.9,'https://picsum.photos/seed/munjha/300/450','https://www.youtube.com/embed/zSWdZVtXT7E','Hindi','NOW_SHOWING'),
('The Silent Guardian','A crime drama following an honest cop in a city ruled by syndicates.',154,'2026-11-14','UA',8.0,'https://picsum.photos/seed/guardian/300/450','https://www.youtube.com/embed/zSWdZVtXT7E','Malayalam','NOW_SHOWING'),
('Incredible Beasts 3D','An animated adventure of magical creatures lost in a big city.',96,'2026-10-25','U',7.5,'https://picsum.photos/seed/beasts/300/450','https://www.youtube.com/embed/zSWdZVtXT7E','English','NOW_SHOWING'),
('Rockstar Revival','A musical journey of a broken musician who rises to fame and loses himself.',158,'2026-08-15','UA',8.3,'https://picsum.photos/seed/rockstar/300/450','https://www.youtube.com/embed/zSWdZVtXT7E','Hindi','NOW_SHOWING'),
('Maamannan Rising','A political thriller about power, caste and redemption in Tamil Nadu.',166,'2026-07-12','UA',8.1,'https://picsum.photos/seed/maamannan/300/450','https://www.youtube.com/embed/zSWdZVtXT7E','Tamil','NOW_SHOWING'),
('Cosmic Drift 2','Sequel to the space survival saga with higher stakes and deeper voids.',139,'2026-12-18','UA',0.0,'https://picsum.photos/seed/cosmic2/300/450','https://www.youtube.com/embed/zSWdZVtXT7E','English','UPCOMING'),
('Sheran Di Kandh','A Punjabi action comedy about a village wrestler turned bodyguard.',127,'2026-12-25','UA',0.0,'https://picsum.photos/seed/sheran/300/450','https://www.youtube.com/embed/zSWdZVtXT7E','Punjabi','UPCOMING'),
('Winterfall: The Last Kingdom','The final chapter of the warring kingdoms saga.',172,'2026-12-31','A',0.0,'https://picsum.photos/seed/winterf/300/450','https://www.youtube.com/embed/zSWdZVtXT7E','English','UPCOMING'),
('Roohaniyat','A slow-burn romance about two strangers meeting every monsoon in Goa.',118,'2027-01-09','U',0.0,'https://picsum.photos/seed/roohani/300/450','https://www.youtube.com/embed/zSWdZVtXT7E','Hindi','UPCOMING');

-- ---------- Movie <-> Genre ----------
INSERT INTO movie_genres (movie_id, genre_id) VALUES
(1,5),(1,2),(2,6),(2,8),(3,1),(3,4),(4,3),(4,4),(5,1),(5,3),
(6,1),(6,4),(7,8),(7,3),(8,10),(8,4),(9,7),(9,2),(10,11),(10,4),
(11,10),(11,4),(12,5),(12,7),(13,3),(13,1),(14,1),(14,4),(15,7),(15,4);

-- ---------- Cast & Crew ----------
INSERT INTO movie_cast (movie_id, person_name, role, character_name) VALUES
(1,'Cooper Vance','ACTOR','Joseph'),(1,'Amelia Hart','ACTOR','Dr. Brand'),(1,'Nolan Prince','DIRECTOR',NULL),
(2,'Ajay Devgn','ACTOR','Kabir'),(2,'R. Madhavan','ACTOR','Aditya'),(2,'Jyoti Deshpande','DIRECTOR',NULL),
(3,'Prabhas','ACTOR','Kalki'),(3,'Deepika Padukone','ACTOR','SUM-80'),(3,'Nag Ashwin','DIRECTOR',NULL),
(4,'Nitanshi Goel','ACTOR','Phool'),(4,'Pratibha Ranta','ACTOR','Jaya'),(4,'Kiran Rao','DIRECTOR',NULL),
(5,'Ryan Reynolds','ACTOR','Wade Wilson'),(5,'Hugh Jackman','ACTOR','Logan'),(5,'Shawn Levy','DIRECTOR',NULL),
(6,'Rishab Shetty','ACTOR','Shiva'),(6,'Rishab Shetty','DIRECTOR',NULL),
(7,'Sharvari Wagh','ACTOR','Munjha'),(7,'Maddock Films','PRODUCER',NULL),
(8,'Fahadh Faasil','ACTOR','SI Anil'),(8,'Lijo Jose Pellissery','DIRECTOR',NULL),
(9,'Rashida Ali','ACTOR','Voice of Zara'),(10,'Ranbir Kapoor','ACTOR','Jordan'),(10,'Imtiaz Ali','DIRECTOR',NULL),
(11,'Udhayanidhi Stalin','ACTOR','Maamannan'),(11,'Vadivelu','ACTOR','Rajakannu'),
(12,'Chris Vega','ACTOR','Commander Holt'),(13,'Diljit Dosanjh','ACTOR','Shera'),
(14,'Emilia Frost','ACTOR','Queen Alia'),(15,'Ava Sharma','ACTOR','Meera');

-- ---------- Events ----------
INSERT INTO events (title, category, description, venue, city, event_date, price_from, image_url, language) VALUES
('Arijit Singh Live in Concert','CONCERT','India''s most loved playback singer performs live.','DY Patil Stadium','Mumbai','2026-12-19',1500.00,'https://picsum.photos/seed/arijit/600/400','Hindi'),
('Sunburn Music Festival','FESTIVAL','Asia''s biggest electronic dance music festival.','Mahalaxmi Race Course','Mumbai','2026-12-27',2500.00,'https://picsum.photos/seed/sunburn/600/400','English'),
('Delhi Comedy Nights','STANDUP','An evening of stand-up with the country''s top comics.','JLN Stadium Auditorium','Delhi','2026-12-14',799.00,'https://picsum.photos/seed/comedy/600/400','Hindi'),
('Hamlet: The Stage Classic','PLAY','Shakespeare''s timeless tragedy on a grand stage.','Nehru Centre Theatre','Mumbai','2026-12-21',899.00,'https://picsum.photos/seed/hamlet/600/400','English'),
('Pro Kabaddi League Final','SPORT','The title clash of Season 12.','Thyagaraj Sports Complex','Delhi','2026-12-30',499.00,'https://picsum.photos/seed/kabaddi/600/400','Hindi'),
('Classical Nights: Pandit Ronu','CONCERT','An evening of Indian classical music.','Siri Fort Auditorium','Delhi','2026-12-16',1200.00,'https://picsum.photos/seed/classical/600/400','Hindi');

-- ---------- Shows (14 active shows across theatres) ----------
INSERT INTO shows (movie_id, theatre_id, screen_id, show_date, show_time, ticket_price) VALUES
(1,1,1,CURDATE(),'10:30:00',280.00),
(1,1,1,CURDATE(),'18:45:00',320.00),
(2,1,2,CURDATE(),'13:15:00',240.00),
(3,1,2,CURDATE(),'21:00:00',300.00),
(4,1,3,CURDATE(),'11:00:00',220.00),
(5,1,4,CURDATE(),'19:30:00',350.00),
(1,2,5,CURDATE(),'12:00:00',260.00),
(2,2,6,CURDATE(),'16:30:00',230.00),
(3,2,7,CURDATE(),'20:00:00',310.00),
(6,3,8,CURDATE(),'18:00:00',270.00),
(4,4,10,CURDATE(),'10:45:00',200.00),
(8,4,11,CURDATE(),'15:00:00',260.00),
(5,4,12,CURDATE(),'22:15:00',330.00),
(9,5,13,CURDATE(),'09:30:00',190.00),
(10,5,14,CURDATE(),'17:00:00',250.00);

-- ---------- Show seats: one row per seat per show ----------
INSERT INTO show_seats (show_id, seat_id, status, price)
SELECT sh.show_id, st.seat_id, 'AVAILABLE',
       ROUND(sh.ticket_price * CASE st.category
             WHEN 'SILVER' THEN 0.75 WHEN 'GOLD' THEN 1.0 ELSE 1.35 END)
FROM shows sh JOIN seats st ON st.screen_id = sh.screen_id;

-- ---------- Sample confirmed booking (with payment) ----------
-- Booked seats for show 1, rows A1-A3 (demonstrates BOOKED state on the seat map)
SET @bk := 'BMS-2026-000001';
INSERT INTO bookings (booking_id, user_id, show_id, number_of_seats, total_amount, booking_status, payment_status)
VALUES (@bk, 2, 1, 3, 675.00, 'CONFIRMED', 'SUCCESS');

INSERT INTO booking_seats (booking_id, show_seat_id, seat_label)
SELECT @bk, ss.show_seat_id, CONCAT(st.seat_row, st.seat_number)
FROM show_seats ss JOIN seats st ON st.seat_id = ss.seat_id
WHERE ss.show_id = 1 AND st.seat_row='A' AND st.seat_number IN (1,2,3);

INSERT INTO payments (booking_id, method, transaction_id, amount, status)
VALUES (@bk, 'UPI', 'TXN-SAMPLE-0001', 675.00, 'SUCCESS');

UPDATE show_seats ss
JOIN booking_seats bs ON bs.show_seat_id = ss.show_seat_id
SET ss.status='BOOKED' WHERE bs.booking_id = @bk;

-- ---------- Reviews ----------
INSERT INTO reviews (user_id, movie_id, rating, comment) VALUES
(2,1,5,'Visually stunning. The climax stayed with me for days.'),
(3,1,4,'Great sound design, slightly long second act.'),
(4,2,4,'Paisa vasool thriller, strong performances.'),
(2,3,5,'Epic scale. Best theatre experience this year.'),
(3,4,5,'Simple, funny and unexpectedly moving.'),
(4,5,4,'Nonstop entertainment for fans.');

-- ---------- Indexes for common queries ----------
CREATE INDEX idx_movies_status_release ON movies(status, release_date);
CREATE INDEX idx_shows_city_theatre ON shows(theatre_id, show_date);
CREATE INDEX idx_booking_status_amount ON bookings(booking_status, total_amount);
