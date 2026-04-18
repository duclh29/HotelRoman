package com.ethereal.backend.dto.admin;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record AdminRoomRequest(
        @NotNull Long hotelId,
        @NotBlank String name,
        String type,
        @Min(0) int quantity,
        @Min(1) int capacityAdults,
        @Min(0) int capacityChildren,
        @NotNull Double sizeSqm,
        String viewType,
        String bedType,
        @NotNull Double pricePerNight,
        String status,
        String mainImageUrl
) {
}
