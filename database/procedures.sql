-- =============================================================
-- Stored Procedures (run after views.sql)
-- =============================================================
USE bookmyshow_db;
DELIMITER //

DROP PROCEDURE IF EXISTS sp_book_ticket //
-- Book a ticket: atomically holds seats and creates a booking.
-- Usage: CALL sp_book_ticket('user@example.com', 1, '5,6,7', @out_booking_id);
CREATE PROCEDURE sp_book_ticket(
    IN p_email      VARCHAR(150),
    IN p_show_id    INT,
    IN p_seat_csv    VARCHAR(500),
    OUT out_booking_id VARCHAR(20)
)
BEGIN
    DECLARE v_user_id INT;
    DECLARE v_amount DECIMAL(10,2);
    DECLARE v_count INT;
    DECLARE v_count_needed INT;
    DECLARE v_seat_id INT;
    DECLARE v_pos INT;
    DECLARE v_item VARCHAR(20);

    START TRANSACTION;

    SELECT user_id INTO v_user_id FROM users WHERE email = p_email;

    IF v_user_id IS NULL THEN
        ROLLBACK; SET out_booking_id = NULL;
    ELSE
        SET v_count_needed = (LENGTH(p_seat_csv) - LENGTH(REPLACE(p_seat_csv, ',', '')) + 1);

        -- verify all requested seats are still available
        SET v_count = (SELECT COUNT(*) FROM show_seats
                       WHERE show_id = p_show_id AND status = 'AVAILABLE'
                         AND show_seat_id IN (
                           SELECT CAST(SUBSTRING_INDEX(SUBSTRING_INDEX(p_seat_csv, ',', n.n), ',', -1) AS UNSIGNED)
                           FROM (SELECT 1 n UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5
                                 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9 UNION SELECT 10) n
                           WHERE n.n <= v_count_needed));

        IF v_count < v_count_needed THEN
            ROLLBACK; SET out_booking_id = NULL;
        ELSE
            SET out_booking_id = CONCAT('BMS-', YEAR(NOW()), '-', LPAD(FLOOR(RAND()*999999), 6, '0'));

            SELECT COALESCE(SUM(price),0) INTO v_amount FROM show_seats
            WHERE show_id = p_show_id AND status='AVAILABLE'
              AND show_seat_id IN (
                SELECT CAST(SUBSTRING_INDEX(SUBSTRING_INDEX(p_seat_csv, ',', n.n), ',', -1) AS UNSIGNED)
                FROM (SELECT 1 n UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5
                      UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9 UNION SELECT 10) n
                WHERE n.n <= v_count_needed);

            INSERT INTO bookings (booking_id, user_id, show_id, number_of_seats, total_amount)
            VALUES (out_booking_id, v_user_id, p_show_id, v_count_needed, v_amount);

            -- hold seats
            SET v_pos = 1;
            WHILE v_pos <= v_count_needed DO
                SET v_seat_id = CAST(SUBSTRING_INDEX(SUBSTRING_INDEX(p_seat_csv, ',', v_pos), ',', -1) AS UNSIGNED);

                UPDATE show_seats SET status = 'HELD'
                WHERE show_id = p_show_id AND show_seat_id = v_seat_id AND status = 'AVAILABLE';

                INSERT INTO booking_seats (booking_id, show_seat_id, seat_label)
                SELECT out_booking_id, show_seat_id,
                       CONCAT(se.seat_row, se.seat_number)
                FROM show_seats ss JOIN seats se ON se.seat_id = ss.seat_id
                WHERE ss.show_id = p_show_id AND ss.show_seat_id = v_seat_id;

                SET v_pos = v_pos + 1;
            END WHILE;
            COMMIT;
        END IF;
    END IF;
END //

DROP PROCEDURE IF EXISTS sp_cancel_booking //
-- Cancel a booking: frees the seats and records status change.
CREATE PROCEDURE sp_cancel_booking(IN p_booking_id VARCHAR(20), OUT out_message VARCHAR(100))
BEGIN
    DECLARE v_status VARCHAR(20);
    DECLARE v_show INT;
    START TRANSACTION;
    SELECT booking_status, show_id INTO v_status, v_show FROM bookings WHERE booking_id = p_booking_id FOR UPDATE;
    IF v_status IS NULL THEN
        SET out_message = 'Booking not found'; ROLLBACK;
    ELSEIF v_status <> 'CONFIRMED' THEN
        SET out_message = 'Only confirmed bookings can be cancelled'; ROLLBACK;
    ELSE
        UPDATE show_seats SET status = 'AVAILABLE'
        WHERE show_id = v_show
          AND show_seat_id IN (SELECT show_seat_id FROM booking_seats WHERE booking_id = p_booking_id);
        UPDATE bookings SET booking_status = 'CANCELLED' WHERE booking_id = p_booking_id;
        SET out_message = 'Booking cancelled';
        COMMIT;
    END IF;
END //

DROP PROCEDURE IF EXISTS sp_check_seat_availability //
-- Check seat availability for a show: returns counts by status and category.
CREATE PROCEDURE sp_check_seat_availability(IN p_show_id INT)
BEGIN
    SELECT ss.status, se.category, COUNT(*) AS seats, MIN(ss.price) AS min_price
    FROM show_seats ss
    JOIN seats se ON se.seat_id = ss.seat_id
    WHERE ss.show_id = p_show_id
    GROUP BY ss.status, se.category
    ORDER BY se.category, ss.status;
END //
DELIMITER ;
