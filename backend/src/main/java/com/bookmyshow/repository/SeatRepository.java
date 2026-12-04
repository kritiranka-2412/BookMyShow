package com.bookmyshow.repository;

import com.bookmyshow.entity.Seat;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SeatRepository extends JpaRepository<Seat, Long> {
    List<Seat> findByScreenIdOrderBySeatRowAscSeatNumberAsc(Long screenId);
    List<Seat> findByScreenId(Long screenId);
}
