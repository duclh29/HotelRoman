package com.ethereal.backend.dto;

import java.time.LocalTime;
import java.util.List;

public record HotelDetailResponse(
        Long id,
        String name,
        String category,
        int stars,
        String city,
        String address,
        String country,
        String description,
        String policies,
        String contactPhone,
        String contactEmail,
        LocalTime checkInTime,
        LocalTime checkOutTime,
        Double basePrice,
        String mainImageUrl,
        List<String> amenities,
        List<RoomResponse> rooms
) {
}
