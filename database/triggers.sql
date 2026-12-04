-- =============================================================
-- Triggers (run after procedures.sql)
-- =============================================================
USE bookmyshow_db;
DELIMITER //

-- 1. Audit log helper table
CREATE TABLE IF NOT EXISTS audit_log (
    log_id     INT AUTO_INCREMENT PRIMARY KEY,
    table_name VARCHAR(50) NOT NULL,
    row_key    VARCHAR(40),
    action     VARCHAR(30) NOT NULL,
    details    VARCHAR(500),
    logged_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

DROP TRIGGER IF EXISTS trg_payment_success_after_insert //
-- 2. When a payment succeeds, mark its booking CONFIRMED and its seats BOOKED.
CREATE TRIGGER trg_payment_success_after_insert
AFTER INSERT ON payments
FOR EACH ROW
BEGIN
    IF NEW.status = 'SUCCESS' THEN
        UPDATE bookings
        SET booking_status = 'CONFIRMED', payment_status = 'SUCCESS'
        WHERE booking_id = NEW.booking_id;

        UPDATE show_seats ss
        JOIN booking_seats bs ON bs.show_seat_id = ss.show_seat_id
        SET ss.status = 'BOOKED'
        WHERE bs.booking_id = NEW.booking_id;
    ELSEIF NEW.status = 'FAILED' THEN
        UPDATE bookings SET payment_status = 'FAILED' WHERE booking_id = NEW.booking_id;
    END IF;
END //

DROP TRIGGER IF EXISTS trg_booking_cancel_after_update //
-- 3. When a booking is cancelled, release its seats.
CREATE TRIGGER trg_booking_cancel_after_update
AFTER UPDATE ON bookings
FOR EACH ROW
BEGIN
    IF NEW.booking_status = 'CANCELLED' AND OLD.booking_status <> 'CANCELLED' THEN
        UPDATE show_seats ss
        JOIN booking_seats bs ON bs.show_seat_id = ss.show_seat_id
        SET ss.status = 'AVAILABLE'
        WHERE bs.booking_id = NEW.booking_id;
    END IF;
END //

DROP TRIGGER IF EXISTS trg_show_seat_status_audit //
-- 4. Audit: track show seat status changes.
CREATE TRIGGER trg_show_seat_status_audit
AFTER UPDATE ON show_seats
FOR EACH ROW
BEGIN
    IF NEW.status <> OLD.status THEN
        INSERT INTO audit_log (table_name, row_key, action, details)
        VALUES ('show_seats', NEW.show_seat_id, CONCAT(OLD.status, '->', NEW.status),
                CONCAT('show #', NEW.show_id));
    END IF;
END //

DROP TRIGGER IF EXISTS trg_review_recompute_rating //
-- 5. Recompute a movie's rating when a review is added (avg*2 for /10 scale).
CREATE TRIGGER trg_review_recompute_rating
AFTER INSERT ON reviews
FOR EACH ROW
BEGIN
    UPDATE movies m
    SET m.rating = (SELECT ROUND(AVG(rating) * 2, 1) FROM reviews WHERE movie_id = NEW.movie_id)
    WHERE m.movie_id = NEW.movie_id;
END //

DROP TRIGGER IF EXISTS trg_booking_seat_guard //
-- 6. Prevent inserting a booking_seats row for a seat already BOOKED.
CREATE TRIGGER trg_booking_seat_guard
BEFORE INSERT ON booking_seats
FOR EACH ROW
BEGIN
    DECLARE v_status VARCHAR(10);
    SELECT status INTO v_status FROM show_seats WHERE show_seat_id = NEW.show_seat_id;
    IF v_status = 'BOOKED' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Seat already booked';
    END IF;
END //

DELIMITER ;
