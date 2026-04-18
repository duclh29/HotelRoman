package com.ethereal.backend.dto.admin;

import jakarta.validation.constraints.NotBlank;

public record AdminBookingStatusRequest(@NotBlank String status) {
}
