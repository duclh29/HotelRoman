package com.ethereal.backend.dto.admin;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record AdminBookingRequest(
        Long userId,
        Long couponId,
        @NotNull Long roomId,
        @NotBlank String guestName,
        @NotBlank String guestPhone,
        @Email @NotBlank String guestEmail,
        @NotNull LocalDate checkIn,
        @NotNull LocalDate checkOut,
        @Min(1) int adults,
        @Min(0) int children,
        @NotNull Double subTotal,
        @NotNull Double taxes,
        @NotNull Double serviceFees,
        @NotNull Double totalPrice,
        String status,
        String specialRequests
) {
}
