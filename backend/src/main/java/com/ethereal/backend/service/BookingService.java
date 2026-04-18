package com.ethereal.backend.service;

import com.ethereal.backend.exception.RoomNotAvailableException;
import com.ethereal.backend.model.Booking;
import com.ethereal.backend.model.BookingDetail;
import com.ethereal.backend.model.Room;
import com.ethereal.backend.repository.BookingRepository;
import com.ethereal.backend.repository.RoomRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private RoomRepository roomRepository;

    @Transactional
    public Booking createBooking(Booking booking) {
        if (booking.getBookingDetails() != null) {
            for (BookingDetail detail : booking.getBookingDetails()) {
                Room room = roomRepository.findById(detail.getRoom().getId())
                        .orElseThrow(() -> new IllegalArgumentException("Room not found with ID: " + detail.getRoom().getId()));
                
                Integer overlappingBookings = bookingRepository.countOverlappingBookings(
                        room.getId(), detail.getCheckIn(), detail.getCheckOut());
                
                int bookedCount = (overlappingBookings != null) ? overlappingBookings : 0;
                
                if (room.getQuantity() - bookedCount <= 0) {
                    throw new RoomNotAvailableException("Room '" + room.getName() + "' is fully booked for the selected dates.");
                }
                
                detail.setBooking(booking);
            }
        }

        booking.setBookingReference("BKG-" + System.currentTimeMillis());
        if (booking.getStatus() == null) {
            booking.setStatus("PENDING");
        }
        return bookingRepository.save(booking);
    }

    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }
}
