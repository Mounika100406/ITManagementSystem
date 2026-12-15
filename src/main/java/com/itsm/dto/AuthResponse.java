package com.itsm.dto;


public record AuthResponse(
    String token,
    String tokenType,
    UserResponse user
) {
}
