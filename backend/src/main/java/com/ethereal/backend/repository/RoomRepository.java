package com.ethereal.backend.repository;

import com.ethereal.backend.model.Room;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RoomRepository extends JpaRepository<Room, Long> {
    List<Room> findByHotelIdAndStatusOrderByPricePerNightAsc(Long hotelId, String status);

    List<Room> findByHotelIdOrderByPricePerNightAsc(Long hotelId);
}

