package com.ethereal.backend.dto;

public record AuthResponse(
        String message,
        String token,
        UserProfileResponse user
) {
}
