package com.userrecovery.auth.service;

import com.userrecovery.auth.dto.*;
import com.userrecovery.auth.entity.RefreshToken;
import com.userrecovery.auth.entity.Role;
import com.userrecovery.auth.entity.User;
import com.userrecovery.auth.repository.RefreshTokenRepository;
import com.userrecovery.auth.repository.RoleRepository;
import com.userrecovery.auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Optional;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UserService userService;

    @Transactional
    public TokenResponse register(RegisterRequest request) {
        log.info("Registering new user: {}", request.getUsername());

        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Username already exists");
        }

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        User user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());

        Role userRole = roleRepository.findByName("ROLE_USER")
                .orElseGet(() -> {
                    Role newRole = new Role();
                    newRole.setName("ROLE_USER");
                    return roleRepository.save(newRole);
                });
        user.setRoles(new HashSet<>(Set.of(userRole)));

        User savedUser = userRepository.save(user);
        log.info("User registered successfully: {}", savedUser.getUsername());

        String accessToken = jwtService.generateToken(savedUser);
        String refreshToken = jwtService.generateRefreshToken(savedUser);

        saveRefreshToken(savedUser, refreshToken);

        UserDTO userDTO = userService.convertToDTO(savedUser);
        return new TokenResponse(accessToken, refreshToken, jwtService.getJwtExpiration(), userDTO);
    }

    @Transactional
    public TokenResponse login(LoginRequest request) {
        log.info("Login attempt for user: {}", request.getUsername());

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);

        User user = userRepository.findByUsernameWithRoles(request.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));

        String accessToken = jwtService.generateToken(user);
        String refreshToken = jwtService.generateRefreshToken(user);

        saveRefreshToken(user, refreshToken);

        UserDTO userDTO = userService.convertToDTO(user);
        log.info("User logged in successfully: {}", user.getUsername());

        return new TokenResponse(accessToken, refreshToken, jwtService.getJwtExpiration(), userDTO);
    }

    @Transactional
    public TokenResponse refreshToken(String refreshToken) {
        log.info("Refreshing token");

        String username = jwtService.extractUsername(refreshToken);

        User user = userRepository.findByUsernameWithRoles(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Optional<RefreshToken> storedToken = refreshTokenRepository.findByToken(refreshToken);
        if (storedToken.isEmpty() || storedToken.get().getExpiryDate().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Invalid or expired refresh token");
        }

        String newAccessToken = jwtService.generateToken(user);
        String newRefreshToken = jwtService.generateRefreshToken(user);

        storedToken.get().setToken(newRefreshToken);
        storedToken.get().setExpiryDate(LocalDateTime.now().plusDays(7));
        refreshTokenRepository.save(storedToken.get());

        UserDTO userDTO = userService.convertToDTO(user);
        log.info("Token refreshed successfully for user: {}", username);

        return new TokenResponse(newAccessToken, newRefreshToken, jwtService.getJwtExpiration(), userDTO);
    }

    @Transactional
    public void logout(String refreshToken) {
        log.info("Logging out user");

        refreshTokenRepository.findByToken(refreshToken)
                .ifPresentOrElse(
                        refreshTokenRepository::delete,
                        () -> { throw new RuntimeException("Refresh token not found"); }
                );

        log.info("User logged out successfully");
    }

    private void saveRefreshToken(User user, String token) {
        refreshTokenRepository.deleteByUserId(user.getId());

        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setUser(user);
        refreshToken.setToken(token);
        refreshToken.setExpiryDate(LocalDateTime.now().plusDays(7));
        refreshTokenRepository.save(refreshToken);
    }
}