package com.ethereal.backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.List;

public record BookingCreateRequest(
        @NotBlank String guestName,
        @NotBlank String guestPhone,
        @Email @NotBlank String guestEmail,
        String specialRequests,
        @NotNull @DecimalMin("0.0") Double subTotal,
        @NotNull @DecimalMin("0.0") Double taxes,
        @NotNull @DecimalMin("0.0") Double serviceFees,
        @NotNull @DecimalMin("0.0") Double totalPrice,
        @Valid @NotEmpty List<BookingDetailRequest> bookingDetails
) {
        public record BookingDetailRequest(
                @NotNull Long roomId,
                @NotNull LocalDate checkIn,
                @NotNull LocalDate checkOut,
                @Min(1) int adults,
                @Min(0) int children
        ) {
        }
}
