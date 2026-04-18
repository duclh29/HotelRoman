package com.ethereal.backend.controller;

import com.ethereal.backend.dto.HotelDetailResponse;
import com.ethereal.backend.dto.HotelSummaryResponse;
import com.ethereal.backend.dto.RoomResponse;
import com.ethereal.backend.model.Amenity;
import com.ethereal.backend.model.Hotel;
import com.ethereal.backend.model.Room;
import com.ethereal.backend.service.HotelService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/hotels")
@CrossOrigin(origins = "http://localhost:5173")
public class HotelController {

    @Autowired
    private HotelService hotelService;

    @GetMapping
    public ResponseEntity<?> getHotels(
            @RequestParam(required = false) String city,
            @RequestParam(required = false) LocalDate checkIn,
            @RequestParam(required = false) LocalDate checkOut,
            @RequestParam(required = false) Integer adults,
            @RequestParam(required = false) Integer children
    ) {
        if ((checkIn == null) != (checkOut == null)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Vui lòng nhập đầy đủ ngày nhận và ngày trả phòng."));
        }
        if (checkIn != null && !checkOut.isAfter(checkIn)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Ngày trả phòng phải sau ngày nhận phòng."));
        }

        List<HotelSummaryResponse> hotels = hotelService.searchHotels(city, checkIn, checkOut, adults, children).stream()
                .map(hotel -> toSummaryResponse(
                        hotel,
                        hotelService.getDisplayPrice(hotel, checkIn, checkOut, adults, children)
                ))
                .toList();
        return ResponseEntity.ok(hotels);
    }

    @GetMapping("/cities")
    public ResponseEntity<List<String>> getVietnamCities() {
        return ResponseEntity.ok(hotelService.getVietnamCities());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getHotelById(
            @PathVariable Long id,
            @RequestParam(required = false) LocalDate checkIn,
            @RequestParam(required = false) LocalDate checkOut,
            @RequestParam(required = false) Integer adults,
            @RequestParam(required = false) Integer children
    ) {
        Hotel hotel = hotelService.getHotelById(id);
        if (hotel == null) {
            return ResponseEntity.notFound().build();
        }

        List<RoomResponse> rooms;
        if (checkIn != null && checkOut != null && adults != null) {
            rooms = hotelService.getAvailableRoomsByHotel(id, checkIn, checkOut, adults, children).stream()
                    .map(this::toRoomResponse)
                    .toList();
        } else {
            rooms = hotelService.getActiveRoomsByHotelId(id).stream()
                    .map(this::toRoomResponse)
                    .toList();
        }

        HotelDetailResponse response = new HotelDetailResponse(
                hotel.getId(),
                hotel.getName(),
                hotel.getCategory(),
                hotel.getStars(),
                hotel.getCity(),
                hotel.getAddress(),
                hotel.getCountry(),
                hotel.getDescription(),
                hotel.getPolicies(),
                hotel.getContactPhone(),
                hotel.getContactEmail(),
                hotel.getCheckInTime(),
                hotel.getCheckOutTime(),
                hotel.getBasePrice(),
                hotel.getMainImageUrl(),
                mapAmenities(hotel.getAmenities()),
                rooms
        );
        return ResponseEntity.ok(response);
    }

    private HotelSummaryResponse toSummaryResponse(Hotel hotel, Double displayPrice) {
        return new HotelSummaryResponse(
                hotel.getId(),
                hotel.getName(),
                hotel.getCategory(),
                hotel.getStars(),
                hotel.getCity(),
                hotel.getAddress(),
                displayPrice,
                hotel.getMainImageUrl(),
                hotel.getDescription()
        );
    }

    private RoomResponse toRoomResponse(Room room) {
        return new RoomResponse(
                room.getId(),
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
                room.getMainImageUrl(),
                mapAmenities(room.getAmenities())
        );
    }

    private List<String> mapAmenities(List<Amenity> amenities) {
        if (amenities == null) {
            return List.of();
        }
        return amenities.stream().map(Amenity::getName).toList();
    }
}
