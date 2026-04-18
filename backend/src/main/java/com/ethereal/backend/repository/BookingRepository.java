package com.ethereal.backend.repository;

import com.ethereal.backend.model.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    @Query("SELECT COUNT(bd) FROM Booking b JOIN b.bookingDetails bd " +
           "WHERE bd.room.id = :roomId " +
           "AND b.status IN ('PENDING', 'CONFIRMED') " +
           "AND bd.checkIn < :checkOut " +
           "AND bd.checkOut > :checkIn")
    Integer countOverlappingBookings(@Param("roomId") Long roomId, 
                                     @Param("checkIn") LocalDate checkIn, 
                                     @Param("checkOut") LocalDate checkOut);

    Optional<Booking> findByBookingReference(String bookingReference);
}

