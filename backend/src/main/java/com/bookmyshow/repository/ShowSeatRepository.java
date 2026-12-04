package com.bookmyshow.repository;

import com.bookmyshow.entity.ShowSeat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;

public interface ShowSeatRepository extends JpaRepository<ShowSeat, Long> {
    List<ShowSeat> findByShowIdOrderBySeat_SeatRowAscSeat_SeatNumberAsc(Long showId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    List<ShowSeat> findAllByIdIn(List<Long> ids);

    Optional<ShowSeat> findByShowIdAndSeatId(Long showId, Long seatId);
    List<ShowSeat> findByShowId(Long showId);
    List<ShowSeat> findByShowIdAndStatus(Long showId, ShowSeat.Status status);
    void deleteByShowId(Long showId);
}
