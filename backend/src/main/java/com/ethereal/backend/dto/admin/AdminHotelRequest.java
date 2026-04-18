package com.ethereal.backend.dto.admin;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record AdminHotelRequest(
        @NotBlank String name,
        String category,
        @Min(1) @Max(5) int stars,
        String city,
        String address,
        String country,
        String description,
        String policies,
        String contactPhone,
        String contactEmail,
        @NotNull Double basePrice,
        String mainImageUrl
) {
}
