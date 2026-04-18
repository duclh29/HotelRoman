package com.ethereal.backend.service;

import com.ethereal.backend.model.Hotel;
import com.ethereal.backend.model.Room;
import com.ethereal.backend.repository.BookingRepository;
import com.ethereal.backend.repository.HotelRepository;
import com.ethereal.backend.repository.RoomRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class HotelService {

    @Autowired
    private HotelRepository hotelRepository;

    @Autowired
    private RoomRepository roomRepository;

    @Autowired
    private BookingRepository bookingRepository;

    public List<Hotel> getHotels(String city) {
        if (city == null || city.isBlank()) {
            return hotelRepository.findByCountryIgnoreCaseOrderByCityAscNameAsc("Việt Nam");
        }
        return hotelRepository.findByCountryIgnoreCaseAndCityIgnoreCaseOrderByStarsDescBasePriceAsc("Việt Nam", city.trim());
    }

    public Hotel getHotelById(Long id) {
        return hotelRepository.findById(id).orElse(null);
    }

    public List<Room> getActiveRoomsByHotelId(Long hotelId) {
        return roomRepository.findByHotelIdAndStatusOrderByPricePerNightAsc(hotelId, "ACTIVE");
    }

    public List<Room> getAvailableRoomsByHotel(Long hotelId, LocalDate checkIn, LocalDate checkOut, Integer adults, Integer children) {
        int requiredAdults = adults == null ? 2 : Math.max(1, adults);
        int requiredChildren = children == null ? 0 : Math.max(0, children);

        return roomRepository.findByHotelIdAndStatusOrderByPricePerNightAsc(hotelId, "ACTIVE").stream()
                .filter(room -> room.getCapacityAdults() >= requiredAdults)
                .filter(room -> room.getCapacityChildren() >= requiredChildren)
                .filter(room -> isRoomAvailable(room, checkIn, checkOut))
                .collect(Collectors.toList());
    }

    public List<Hotel> searchHotels(String city, LocalDate checkIn, LocalDate checkOut, Integer adults, Integer children) {
        return getHotels(city).stream()
                .filter(hotel -> {
                    if (checkIn == null || checkOut == null) {
                        return getAvailableRoomsByHotel(hotel.getId(), null, null, adults, children).size() > 0;
                    }
                    return getAvailableRoomsByHotel(hotel.getId(), checkIn, checkOut, adults, children).size() > 0;
                })
                .sorted(Comparator.comparing(Hotel::getStars).reversed().thenComparing(Hotel::getBasePrice))
                .toList();
    }

    public List<String> getVietnamCities() {
        return hotelRepository.findDistinctCitiesByCountry("Việt Nam");
    }

    public Double getDisplayPrice(Hotel hotel, LocalDate checkIn, LocalDate checkOut, Integer adults, Integer children) {
        return getAvailableRoomsByHotel(hotel.getId(), checkIn, checkOut, adults, children).stream()
                .map(Room::getPricePerNight)
                .filter(price -> price != null)
                .min(Double::compareTo)
                .orElse(hotel.getBasePrice());
    }

    private boolean isRoomAvailable(Room room, LocalDate checkIn, LocalDate checkOut) {
        if (checkIn == null || checkOut == null) {
            return true;
        }

        Integer overlappingBookings = bookingRepository.countOverlappingBookings(room.getId(), checkIn, checkOut);
        int bookedCount = overlappingBookings == null ? 0 : overlappingBookings;
        return room.getQuantity() - bookedCount > 0;
    }
}
