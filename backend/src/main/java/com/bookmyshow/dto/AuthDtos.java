package com.bookmyshow.dto;

import jakarta.validation.constraints.*;

public class AuthDtos {

    public record RegisterRequest(
            @NotBlank(message = "Name is required") @Size(max = 100) String name,
            @NotBlank @Email(message = "Enter a valid email address") String email,
            @NotBlank @Size(min = 6, max = 72, message = "Password must be at least 6 characters") String password,
            @Pattern(regexp = "^\\d{10}$", message = "Phone must be exactly 10 digits") String phone) {}

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password) {}

    public record AuthResponse(String token, String email, String name, String role) {}

    public record UpdateProfileRequest(
            @NotBlank @Size(max = 100) String name,
            @Pattern(regexp = "^\\d{10}$", message = "Phone must be exactly 10 digits") String phone) {}

    public record UserProfile(Long id, String name, String email, String phone, String role,
                              java.time.LocalDateTime createdAt) {}
}
