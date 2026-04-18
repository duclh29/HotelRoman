package com.ethereal.backend.controller;

import com.ethereal.backend.dto.admin.*;
import com.ethereal.backend.model.*;
import com.ethereal.backend.repository.BookingRepository;
import com.ethereal.backend.repository.CouponRepository;
import com.ethereal.backend.repository.HotelRepository;
import com.ethereal.backend.repository.RoomRepository;
import com.ethereal.backend.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:5173")
public class AdminController {

    @Autowired
    private HotelRepository hotelRepository;

    @Autowired
    private RoomRepository roomRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CouponRepository couponRepository;

    @GetMapping("/hotels")
    public ResponseEntity<List<AdminHotelResponse>> getHotels() {
        return ResponseEntity.ok(
                hotelRepository.findAll().stream()
                        .sorted(Comparator.comparing(Hotel::getId))
                        .map(this::toAdminHotelResponse)
                        .toList()
        );
    }

    @PostMapping("/hotels")
    public ResponseEntity<AdminHotelResponse> createHotel(@Valid @RequestBody AdminHotelRequest request) {
        Hotel hotel = new Hotel();
        applyHotelRequest(hotel, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(toAdminHotelResponse(hotelRepository.save(hotel)));
    }

    @PutMapping("/hotels/{id}")
    public ResponseEntity<?> updateHotel(@PathVariable Long id, @Valid @RequestBody AdminHotelRequest request) {
        Hotel hotel = hotelRepository.findById(id).orElse(null);
        if (hotel == null) {
            return ResponseEntity.notFound().build();
        }
        applyHotelRequest(hotel, request);
        return ResponseEntity.ok(toAdminHotelResponse(hotelRepository.save(hotel)));
    }

    @DeleteMapping("/hotels/{id}")
    public ResponseEntity<?> deleteHotel(@PathVariable Long id) {
        if (!hotelRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        hotelRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/rooms")
    public ResponseEntity<List<AdminRoomResponse>> getRooms() {
        return ResponseEntity.ok(
                roomRepository.findAll().stream()
                        .sorted(Comparator.comparing(Room::getId))
                        .map(this::toAdminRoomResponse)
                        .toList()
        );
    }

    @PostMapping("/rooms")
    public ResponseEntity<?> createRoom(@Valid @RequestBody AdminRoomRequest request) {
        Hotel hotel = hotelRepository.findById(request.hotelId()).orElse(null);
        if (hotel == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Khách sạn không tồn tại."));
        }
        Room room = new Room();
        room.setHotel(hotel);
        applyRoomRequest(room, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(toAdminRoomResponse(roomRepository.save(room)));
    }

    @PutMapping("/rooms/{id}")
    public ResponseEntity<?> updateRoom(@PathVariable Long id, @Valid @RequestBody AdminRoomRequest request) {
        Room room = roomRepository.findById(id).orElse(null);
        if (room == null) {
            return ResponseEntity.notFound().build();
        }
        Hotel hotel = hotelRepository.findById(request.hotelId()).orElse(null);
        if (hotel == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Khách sạn không tồn tại."));
        }
        room.setHotel(hotel);
        applyRoomRequest(room, request);
        return ResponseEntity.ok(toAdminRoomResponse(roomRepository.save(room)));
    }

    @DeleteMapping("/rooms/{id}")
    public ResponseEntity<?> deleteRoom(@PathVariable Long id) {
        if (!roomRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        roomRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/bookings")
    public ResponseEntity<List<AdminBookingResponse>> getBookings() {
        return ResponseEntity.ok(
                bookingRepository.findAll().stream()
                        .sorted(Comparator.comparing(Booking::getId))
                        .map(this::toAdminBookingResponse)
                        .toList()
        );
    }

    @PostMapping("/bookings")
    public ResponseEntity<?> createBooking(@Valid @RequestBody AdminBookingRequest request) {
        Room room = roomRepository.findById(request.roomId()).orElse(null);
        if (room == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Phòng không tồn tại."));
        }
        if (!request.checkOut().isAfter(request.checkIn())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Ngày trả phòng phải sau ngày nhận phòng."));
        }

        Booking booking = new Booking();
        if (request.userId() != null) {
            userRepository.findById(request.userId()).ifPresent(booking::setUser);
        }
        if (request.couponId() != null) {
            couponRepository.findById(request.couponId()).ifPresent(booking::setCoupon);
        }
        booking.setBookingReference("ADM-" + System.currentTimeMillis());
        booking.setGuestName(request.guestName());
        booking.setGuestPhone(request.guestPhone());
        booking.setGuestEmail(request.guestEmail());
        booking.setSubTotal(request.subTotal());
        booking.setTaxes(request.taxes());
        booking.setServiceFees(request.serviceFees());
        booking.setTotalPrice(request.totalPrice());
        booking.setStatus(request.status() == null || request.status().isBlank() ? "PENDING" : request.status());
        booking.setSpecialRequests(request.specialRequests());

        BookingDetail detail = new BookingDetail();
        detail.setBooking(booking);
        detail.setRoom(room);
        detail.setCheckIn(request.checkIn());
        detail.setCheckOut(request.checkOut());
        detail.setAdults(request.adults());
        detail.setChildren(request.children());
        long nights = ChronoUnit.DAYS.between(request.checkIn(), request.checkOut());
        detail.setPriceAtBooking(request.subTotal() / Math.max(1, nights));
        booking.setBookingDetails(List.of(detail));

        Booking saved = bookingRepository.save(booking);
        return ResponseEntity.status(HttpStatus.CREATED).body(toAdminBookingResponse(saved));
    }

    @PutMapping("/bookings/{id}/status")
    public ResponseEntity<?> updateBookingStatus(@PathVariable Long id, @Valid @RequestBody AdminBookingStatusRequest request) {
        Booking booking = bookingRepository.findById(id).orElse(null);
        if (booking == null) {
            return ResponseEntity.notFound().build();
        }
        booking.setStatus(request.status());
        return ResponseEntity.ok(toAdminBookingResponse(bookingRepository.save(booking)));
    }

    @DeleteMapping("/bookings/{id}")
    public ResponseEntity<?> deleteBooking(@PathVariable Long id) {
        if (!bookingRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        bookingRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private void applyHotelRequest(Hotel hotel, AdminHotelRequest request) {
        hotel.setName(request.name());
        hotel.setCategory(request.category());
        hotel.setStars(request.stars());
        hotel.setCity(request.city());
        hotel.setAddress(request.address());
        hotel.setCountry(request.country());
        hotel.setDescription(request.description());
        hotel.setPolicies(request.policies());
        hotel.setContactPhone(request.contactPhone());
        hotel.setContactEmail(request.contactEmail());
        hotel.setBasePrice(request.basePrice());
        hotel.setMainImageUrl(request.mainImageUrl());
    }

    private void applyRoomRequest(Room room, AdminRoomRequest request) {
        room.setName(request.name());
        room.setType(request.type());
        room.setQuantity(request.quantity());
        room.setCapacityAdults(request.capacityAdults());
        room.setCapacityChildren(request.capacityChildren());
        room.setSizeSqm(request.sizeSqm());
        room.setViewType(request.viewType());
        room.setBedType(request.bedType());
        room.setPricePerNight(request.pricePerNight());
        room.setStatus(request.status() == null || request.status().isBlank() ? "ACTIVE" : request.status());
        room.setMainImageUrl(request.mainImageUrl());
    }

    private AdminHotelResponse toAdminHotelResponse(Hotel hotel) {
        return new AdminHotelResponse(
                hotel.getId(),
                hotel.getName(),
                hotel.getCategory(),
                hotel.getStars(),
                hotel.getCity(),
                hotel.getAddress(),
                hotel.getCountry(),
                hotel.getBasePrice(),
                hotel.getContactPhone(),
                hotel.getContactEmail(),
                hotel.getMainImageUrl()
        );
    }

    private AdminRoomResponse toAdminRoomResponse(Room room) {
        return new AdminRoomResponse(
                room.getId(),
                room.getHotel().getId(),
                room.getHotel().getName(),
                room.getName(),
                room.getType(),
                room.getQuantity(),
                room.getCapacityAdults(),
                room.getCapacityChildren(),
                room.getSizeSqm(),
                room.getViewType(),
                room.getBedType(),
                room.getPricePerNight(),
                room.getStatus(),
                room.getMainImageUrl()
        );
    }

    private AdminBookingResponse toAdminBookingResponse(Booking booking) {
        BookingDetail detail = booking.getBookingDetails() != null && !booking.getBookingDetails().isEmpty()
                ? booking.getBookingDetails().get(0)
                : null;

        return new AdminBookingResponse(
                booking.getId(),
                booking.getBookingReference(),
                booking.getGuestName(),
                booking.getGuestPhone(),
                booking.getGuestEmail(),
                detail != null ? detail.getRoom().getId() : null,
                detail != null ? detail.getRoom().getName() : null,
                detail != null ? detail.getRoom().getHotel().getName() : null,
                detail != null ? detail.getCheckIn() : null,
                detail != null ? detail.getCheckOut() : null,
                detail != null ? detail.getAdults() : 0,
                detail != null ? detail.getChildren() : 0,
                booking.getTotalPrice(),
                booking.getStatus()
        );
    }
}
