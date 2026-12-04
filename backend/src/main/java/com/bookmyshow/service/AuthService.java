package com.bookmyshow.service;

import com.bookmyshow.dto.AuthDtos.*;
import com.bookmyshow.entity.User;
import com.bookmyshow.exception.BadRequestException;
import com.bookmyshow.exception.ResourceNotFoundException;
import com.bookmyshow.repository.UserRepository;
import com.bookmyshow.security.JwtService;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.email())) {
            throw new BadRequestException("An account with this email already exists");
        }
        User user = User.builder()
                .name(request.name())
                .email(request.email())
                .password(passwordEncoder.encode(request.password()))
                .phone(request.phone())
                .role(User.Role.USER)
                .build();
        userRepository.save(user);
        return buildAuthResponse(user);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.email())
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));
        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new BadCredentialsException("Invalid email or password");
        }
        return buildAuthResponse(user);
    }

    private AuthResponse buildAuthResponse(User user) {
        String token = jwtService.generateToken(
                org.springframework.security.core.userdetails.User.builder()
                        .username(user.getEmail())
                        .password(user.getPassword())
                        .authorities(new org.springframework.security.core.authority
                                .SimpleGrantedAuthority("ROLE_" + user.getRole().name()))
                        .build());
        return new AuthResponse(token, user.getEmail(), user.getName(), user.getRole().name());
    }

    @Transactional(readOnly = true)
    public UserProfile getProfile(String email) {
        User user = findUser(email);
        return new UserProfile(user.getId(), user.getName(), user.getEmail(),
                user.getPhone(), user.getRole().name(), user.getCreatedAt());
    }

    @Transactional
    public UserProfile updateProfile(String email, UpdateProfileRequest request) {
        User user = findUser(email);
        user.setName(request.name());
        user.setPhone(request.phone());
        userRepository.save(user);
        return new UserProfile(user.getId(), user.getName(), user.getEmail(),
                user.getPhone(), user.getRole().name(), user.getCreatedAt());
    }

    private User findUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));
    }
}
