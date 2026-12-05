-- This file runs automatically after Hibernate creates the schema (ddl-auto=create)
-- It inserts the join table entries and sample data for the cloud deployment.

-- Genres
INSERT IGNORE INTO genres (genre_id, name) VALUES
(1,'Action'),(2,'Adventure'),(3,'Comedy'),(4,'Drama'),(5,'Sci-Fi'),
(6,'Thriller'),(7,'Romance'),(8,'Horror'),(9,'Animation'),(10,'Crime'),
(11,'Musical'),(12,'Biography');

-- Users  (password: user123 / admin123 — BCrypt)
INSERT IGNORE INTO users (user_id, name, email, password_hash, phone, role) VALUES
(1,'Aarav Sharma','aarav@example.com','$2a$10$WtVshredL.s0kOvBO1nNl..qP3bFeAn.ywUxYFhAOScO1gKbUuZiK','9810011111','USER'),
(2,'Priya Menon','priya@example.com','$2a$10$WtVshredL.s0kOvBO1nNl..qP3bFeAn.ywUxYFhAOScO1gKbUuZiK','9810022222','USER'),
(3,'Rahul Verma','rahul@example.com','$2a$10$WtVshredL.s0kOvBO1nNl..qP3bFeAn.ywUxYFhAOScO1gKbUuZiK','9810033333','USER'),
(4,'Sneha Iyer','sneha@example.com','$2a$10$WtVshredL.s0kOvBO1nNl..qP3bFeAn.ywUxYFhAOScO1gKbUuZiK','9810044444','USER'),
(5,'System Admin','admin@bookmyshow.com','$2a$10$Dn.RhWzDRKdsNwT9VHLYvOoFPKkYJUR2lWgcyJMYhgoWLikl1AuEO','9800000000','ADMIN');

-- Movies
INSERT IGNORE INTO movies (movie_id,title,description,duration,release_date,certificate,rating,poster_url,trailer_url,language,status) VALUES
(1,'Interstellar Odyssey','A team of astronauts travels through a wormhole to find humanity a new home.',169,'2026-11-13','UA',9.1,'https://picsum.photos/seed/interst/300/450','https://www.youtube.com/embed/zSWdZVtXT7E','English','NOW_SHOWING'),
(2,'Shaitaan Nights','A gripping supernatural thriller where a family holiday turns into a nightmare.',142,'2026-11-07','UA',8.2,'https://picsum.photos/seed/shaitaan/300/450','https://www.youtube.com/embed/zSWdZVtXT7E','Hindi','NOW_SHOWING'),
(3,'Kalki: The Last Warrior','A dystopian epic about the final avatar who rises to save the world.',181,'2026-11-21','UA',8.6,'https://picsum.photos/seed/kalki/300/450','https://www.youtube.com/embed/zSWdZVtXT7E','Telugu','NOW_SHOWING'),
(4,'Laapata Ladies','Two brides get swapped on a train journey, unfolding a comedy of errors.',122,'2026-10-02','U',8.8,'https://picsum.photos/seed/laapata/300/450','https://www.youtube.com/embed/zSWdZVtXT7E','Hindi','NOW_SHOWING'),
(5,'Deadpool & Wolverine','The merc with a mouth teams up with the adamantium clawed mutant.',128,'2026-10-18','A',8.4,'https://picsum.photos/seed/dpool/300/450','https://www.youtube.com/embed/zSWdZVtXT7E','English','NOW_SHOWING'),
(6,'Kantara: Chapter 2','A tribal warrior fights to protect his forest and his people.',148,'2026-11-28','UA',8.5,'https://picsum.photos/seed/kantara/300/450','https://www.youtube.com/embed/zSWdZVtXT7E','Kannada','NOW_SHOWING'),
(7,'Munjha: The Haunting','A horror comedy about a vengeful spirit haunting a family mansion.',135,'2026-09-20','UA',7.9,'https://picsum.photos/seed/munjha/300/450','https://www.youtube.com/embed/zSWdZVtXT7E','Hindi','NOW_SHOWING'),
(8,'The Silent Guardian','A crime drama following an honest cop in a city ruled by syndicates.',154,'2026-11-14','UA',8.0,'https://picsum.photos/seed/guardian/300/450','https://www.youtube.com/embed/zSWdZVtXT7E','Malayalam','NOW_SHOWING'),
(9,'Incredible Beasts 3D','An animated adventure of magical creatures lost in a big city.',96,'2026-10-25','U',7.5,'https://picsum.photos/seed/beasts/300/450','https://www.youtube.com/embed/zSWdZVtXT7E','English','NOW_SHOWING'),
(10,'Rockstar Revival','A musical journey of a broken musician who rises to fame.',158,'2026-08-15','UA',8.3,'https://picsum.photos/seed/rockstar/300/450','https://www.youtube.com/embed/zSWdZVtXT7E','Hindi','NOW_SHOWING'),
(11,'Maamannan Rising','A political thriller about power, caste and redemption.',166,'2026-07-12','UA',8.1,'https://picsum.photos/seed/maamannan/300/450','https://www.youtube.com/embed/zSWdZVtXT7E','Tamil','NOW_SHOWING'),
(12,'Cosmic Drift 2','Sequel to the space survival saga with higher stakes.',139,'2026-12-18','UA',0.0,'https://picsum.photos/seed/cosmic2/300/450','https://www.youtube.com/embed/zSWdZVtXT7E','English','UPCOMING'),
(13,'Sheran Di Kandh','A Punjabi action comedy about a village wrestler turned bodyguard.',127,'2026-12-25','UA',0.0,'https://picsum.photos/seed/sheran/300/450','https://www.youtube.com/embed/zSWdZVtXT7E','Punjabi','UPCOMING'),
(14,'Winterfall: The Last Kingdom','The final chapter of the warring kingdoms saga.',172,'2026-12-31','A',0.0,'https://picsum.photos/seed/winterf/300/450','https://www.youtube.com/embed/zSWdZVtXT7E','English','UPCOMING'),
(15,'Roohaniyat','A slow-burn romance about two strangers meeting every monsoon.',118,'2027-01-09','U',0.0,'https://picsum.photos/seed/roohani/300/450','https://www.youtube.com/embed/zSWdZVtXT7E','Hindi','UPCOMING');

-- Movie <-> Genre join
INSERT IGNORE INTO movie_genres (movie_id,genre_id) VALUES
(1,5),(1,2),(2,6),(2,8),(3,1),(3,4),(4,3),(4,4),(5,1),(5,3),
(6,1),(6,4),(7,8),(7,3),(8,10),(8,4),(9,7),(9,2),(10,11),(10,4),
(11,10),(11,4),(12,5),(12,7),(13,3),(13,1),(14,1),(14,4),(15,7),(15,4);

-- Movie cast
INSERT IGNORE INTO movie_cast (cast_id,movie_id,person_name,role,character_name) VALUES
(1,1,'Cooper Vance','ACTOR','Joseph'),(2,1,'Amelia Hart','ACTOR','Dr. Brand'),(3,1,'Nolan Prince','DIRECTOR',NULL),
(4,2,'Ajay Devgn','ACTOR','Kabir'),(5,2,'R. Madhavan','ACTOR','Aditya'),(6,2,'Jyoti Deshpande','DIRECTOR',NULL),
(7,3,'Prabhas','ACTOR','Kalki'),(8,3,'Deepika Padukone','ACTOR','SUM-80'),(9,3,'Nag Ashwin','DIRECTOR',NULL),
(10,4,'Nitanshi Goel','ACTOR','Phool'),(11,4,'Kiran Rao','DIRECTOR',NULL),
(12,5,'Ryan Reynolds','ACTOR','Wade Wilson'),(13,5,'Hugh Jackman','ACTOR','Logan'),(14,5,'Shawn Levy','DIRECTOR',NULL),
(15,6,'Rishab Shetty','ACTOR','Shiva'),(16,6,'Rishab Shetty','DIRECTOR',NULL),
(17,10,'Ranbir Kapoor','ACTOR','Jordan'),(18,10,'Imtiaz Ali','DIRECTOR',NULL);

-- Theatres
INSERT IGNORE INTO theatres (theatre_id,theatre_name,address,city,state,total_screens) VALUES
(1,'PVR Cinemas Phoenix Mall','Phoenix Marketcity, Kurla West','Mumbai','Maharashtra',4),
(2,'INOX Nariman Point','Nariman Point, Marine Drive','Mumbai','Maharashtra',3),
(3,'Cinepolis Fun Republic','Andheri West Link Road','Mumbai','Maharashtra',2),
(4,'PVR Select Citywalk','Select Citywalk, Saket','Delhi','Delhi',3),
(5,'INOX Nehru Place','Nehru Place District Centre','Delhi','Delhi',2);

-- Screens
INSERT IGNORE INTO screens (screen_id,theatre_id,screen_number,silver_rows,gold_rows,platinum_rows,seats_per_row) VALUES
(1,1,1,3,3,3,12),(2,1,2,3,3,3,12),(3,1,3,3,3,3,12),(4,1,4,2,3,2,12),
(5,2,1,3,3,3,12),(6,2,2,3,3,3,12),(7,2,3,2,3,2,12),
(8,3,1,3,3,3,12),(9,3,2,3,3,3,12),
(10,4,1,3,3,3,12),(11,4,2,3,3,3,12),(12,4,3,2,3,2,12),
(13,5,1,3,3,3,12),(14,5,2,2,3,2,12);

-- Events
INSERT IGNORE INTO events (event_id,title,category,description,venue,city,event_date,price_from,image_url,language) VALUES
(1,'Arijit Singh Live in Concert','CONCERT','India''s most loved playback singer performs live.','DY Patil Stadium','Mumbai','2026-12-19',1500.00,'https://picsum.photos/seed/arijit/600/400','Hindi'),
(2,'Sunburn Music Festival','FESTIVAL','Asia''s biggest electronic dance music festival.','Mahalaxmi Race Course','Mumbai','2026-12-27',2500.00,'https://picsum.photos/seed/sunburn/600/400','English'),
(3,'Delhi Comedy Nights','STANDUP','An evening of stand-up with the country''s top comics.','JLN Stadium Auditorium','Delhi','2026-12-14',799.00,'https://picsum.photos/seed/comedy/600/400','Hindi'),
(4,'Hamlet: The Stage Classic','PLAY','Shakespeare''s timeless tragedy on a grand stage.','Nehru Centre Theatre','Mumbai','2026-12-21',899.00,'https://picsum.photos/seed/hamlet/600/400','English'),
(5,'Pro Kabaddi League Final','SPORT','The title clash of Season 12.','Thyagaraj Sports Complex','Delhi','2026-12-30',499.00,'https://picsum.photos/seed/kabaddi/600/400','Hindi');
