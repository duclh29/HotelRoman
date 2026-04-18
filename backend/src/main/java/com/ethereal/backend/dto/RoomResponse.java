package com.ethereal.backend.dto;

import java.util.List;

public record RoomResponse(
        Long id,
        String name,
        String type,
        int quantity,
        int capacityAdults,
        int capacityChildren,
        double sizeSqm,
        String viewType,
        String bedType,
        Double pricePerNight,
        String status,
        String mainImageUrl,
        List<String> amenities
) {
}
