package com.ethereal.backend.controller;

import com.ethereal.backend.dto.BookingCreateRequest;
import com.ethereal.backend.dto.BookingResponse;
import com.ethereal.backend.exception.RoomNotAvailableException;
import com.ethereal.backend.model.Booking;
import com.ethereal.backend.model.BookingDetail;
import com.ethereal.backend.model.Room;
import com.ethereal.backend.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "http://localhost:5173")
public class BookingController {

    @Autowired
    private BookingService bookingService;

    @PostMapping
    public ResponseEntity<BookingResponse> createBooking(@Valid @RequestBody BookingCreateRequest request) {
        Booking booking = new Booking();
        booking.setGuestName(request.guestName());
        booking.setGuestPhone(request.guestPhone());
        booking.setGuestEmail(request.guestEmail());
        booking.setSpecialRequests(request.specialRequests());
        booking.setSubTotal(request.subTotal());
        booking.setTaxes(request.taxes());
        booking.setServiceFees(request.serviceFees());
        booking.setTotalPrice(request.totalPrice());

        List<BookingDetail> details = request.bookingDetails().stream()
                .map(detailRequest -> {
                    BookingDetail detail = new BookingDetail();
                    Room room = new Room();
                    room.setId(detailRequest.roomId());
                    detail.setRoom(room);
                    detail.setCheckIn(detailRequest.checkIn());
                    detail.setCheckOut(detailRequest.checkOut());
                    detail.setAdults(detailRequest.adults());
                    detail.setChildren(detailRequest.children());
                    long nights = ChronoUnit.DAYS.between(detailRequest.checkIn(), detailRequest.checkOut());
                    if (nights <= 0) {
                        throw new IllegalArgumentException("Check-out must be after check-in.");
                    }
                    detail.setPriceAtBooking((request.subTotal() / nights));
                    return detail;
                })
                .toList();

        booking.setBookingDetails(details);

        Booking savedBooking = bookingService.createBooking(booking);
        BookingResponse response = new BookingResponse(
                savedBooking.getId(),
                savedBooking.getBookingReference(),
                savedBooking.getStatus(),
                savedBooking.getTotalPrice(),
                savedBooking.getGuestName(),
                savedBooking.getGuestEmail()
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @ExceptionHandler(RoomNotAvailableException.class)
    public ResponseEntity<Map<String, String>> handleRoomUnavailable(RoomNotAvailableException exception) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("message", exception.getMessage()));
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> handleIllegalArgument(IllegalArgumentException exception) {
        return ResponseEntity.badRequest().body(Map.of("message", exception.getMessage()));
    }
}
