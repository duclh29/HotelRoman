package com.ethereal.backend.dto.admin;

public record AdminHotelResponse(
        Long id,
        String name,
        String category,
        int stars,
        String city,
        String address,
        String country,
        Double basePrice,
        String contactPhone,
        String contactEmail,
        String mainImageUrl
) {
}
