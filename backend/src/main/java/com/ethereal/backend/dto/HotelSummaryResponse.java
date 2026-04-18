package com.ethereal.backend.dto;

public record HotelSummaryResponse(
        Long id,
        String name,
        String category,
        int stars,
        String city,
        String address,
        Double basePrice,
        String mainImageUrl,
        String description
) {
}
