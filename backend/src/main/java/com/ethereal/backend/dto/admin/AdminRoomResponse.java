package com.ethereal.backend.dto.admin;

public record AdminRoomResponse(
        Long id,
        Long hotelId,
        String hotelName,
        String name,
        String type,
        int quantity,
        int capacityAdults,
        int capacityChildren,
        Double sizeSqm,
        String viewType,
        String bedType,
        Double pricePerNight,
        String status,
        String mainImageUrl
) {
}
