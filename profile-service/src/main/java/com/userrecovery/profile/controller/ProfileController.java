package com.userrecovery.profile.controller;

import com.userrecovery.profile.dto.ProfileRequest;
import com.userrecovery.profile.dto.ProfileResponse;
import com.userrecovery.profile.service.ProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
@Slf4j
//@CrossOrigin(origins = "http://localhost:3000", allowCredentials = "true")
public class ProfileController {

    private final ProfileService profileService;

    @PostMapping("/{userId}")
    public ResponseEntity<ProfileResponse> createOrUpdateProfile(
            @PathVariable Long userId,
            @Valid @RequestBody ProfileRequest request) {

        log.info("Creating/updating profile for user: {}", userId);
        ProfileResponse response = profileService.createOrUpdateProfile(userId, request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{userId}")
    public ResponseEntity<ProfileResponse> getProfile(@PathVariable Long userId) {
        log.info("Getting profile for user: {}", userId);
        ProfileResponse response = profileService.getProfile(userId);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{userId}")
    public ResponseEntity<Map<String, String>> deleteProfile(@PathVariable Long userId) {
        log.info("Deleting profile for user: {}", userId);
        profileService.deleteProfile(userId);
        return ResponseEntity.ok(Map.of("message", "Profile deleted successfully"));
    }

    @GetMapping("/{userId}/preferences")
    public ResponseEntity<ProfileResponse> getUserPreferences(@PathVariable Long userId) {
        log.info("Getting preferences for user: {}", userId);
        ProfileResponse response = profileService.getUserPreferences(userId);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{userId}/preferences")
    public ResponseEntity<ProfileResponse> updatePreferences(
            @PathVariable Long userId,
            @RequestBody Map<String, Object> preferences) {

        log.info("Updating preferences for user: {}", userId);
        ProfileResponse response = profileService.updatePreferences(userId, preferences);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(Map.of("status", "UP", "service", "profile-service"));
    }
}