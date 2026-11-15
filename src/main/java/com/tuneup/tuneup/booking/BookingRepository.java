package com.tuneup.tuneup.booking;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByCustomerEmailOrderByStartsAtDesc(String email);

    List<Booking> findAllByOrderByStartsAtAsc();

    Optional<Booking> findByStripeSessionId(String stripeSessionId);

    @Query("""
        select count(b) > 0 from Booking b
        where b.status in :statuses
          and b.startsAt < :end
          and b.endsAt > :start
        """)
    boolean existsOverlapping(@Param("start") Instant start,
                              @Param("end") Instant end,
                              @Param("statuses") Collection<BookingStatus> statuses);
}