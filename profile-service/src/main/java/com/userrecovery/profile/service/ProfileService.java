package com.userrecovery.profile.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.userrecovery.profile.dto.ProfileRequest;
import com.userrecovery.profile.dto.ProfileResponse;
import com.userrecovery.profile.entity.ActivityLog;
import com.userrecovery.profile.entity.UserPreferences;
import com.userrecovery.profile.entity.UserProfile;
import com.userrecovery.profile.repository.ActivityRepository;
import com.userrecovery.profile.repository.PreferencesRepository;
import com.userrecovery.profile.repository.ProfileRepository;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProfileService {

    private final ProfileRepository profileRepository;
    private final PreferencesRepository preferencesRepository;
    private final ActivityRepository activityRepository;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    private final HttpServletRequest httpServletRequest;

    // =======================
    // Profile CRUD
    // =======================

    @Transactional
    public ProfileResponse createOrUpdateProfile(Long userId, ProfileRequest request) {
        try {
            log.info("Processing profile for user: {}", userId);

            UserProfile profile = profileRepository.findByUserId(userId)
                    .map(existing -> updateProfileFromRequest(existing, request))
                    .orElseGet(() -> createProfileFromRequest(userId, request));

            UserProfile savedProfile = profileRepository.save(profile);

            ensurePreferencesExist(userId);

            logActivity(userId, profile.getId() == null ? "PROFILE_CREATE" : "PROFILE_UPDATE",
                    "Profile saved successfully");

            return createResponse(savedProfile, "Profile saved successfully");

        } catch (Exception e) {
            log.error("Error saving profile for user {}: {}", userId, e.getMessage());
            logFailureToRecoveryService("profile-service", "CREATE_UPDATE_PROFILE",
                    userId.toString(), request.toString(), e.getMessage());
            throw new RuntimeException("Failed to save profile. Recovery initiated: " + e.getMessage());
        }
    }

    @Transactional(readOnly = true)
    public ProfileResponse getProfile(Long userId) {
        UserProfile profile = profileRepository.findByUserIdWithPreferences(userId)
                .orElseThrow(() -> {
                    String error = "Profile not found for user: " + userId;
                    logFailureToRecoveryService("profile-service", "GET_PROFILE",
                            userId.toString(), "GET request", error);
                    return new RuntimeException(error);
                });

        logActivity(userId, "PROFILE_VIEW", "User viewed profile");
        return createResponse(profile, "Profile retrieved successfully");
    }

    @Transactional
    public void deleteProfile(Long userId) {
        try {
            preferencesRepository.deleteByUserId(userId);
            profileRepository.deleteByUserId(userId);
            logActivity(userId, "PROFILE_DELETE", "User profile deleted");
            log.info("Profile deleted for user: {}", userId);
        } catch (Exception e) {
            log.error("Error deleting profile for user {}: {}", userId, e.getMessage());
            logFailureToRecoveryService("profile-service", "DELETE_PROFILE",
                    userId.toString(), "DELETE request", e.getMessage());
            throw new RuntimeException("Failed to delete profile", e);
        }
    }

    // =======================
    // Preferences
    // =======================

    @Transactional
    public ProfileResponse getUserPreferences(Long userId) {
        ensurePreferencesExist(userId); // make sure preferences exist

        logActivity(userId, "PREFERENCES_VIEW", "User viewed preferences");
        return ProfileResponse.builder()
                .userId(userId)
                .preferences(getPreferencesMap(userId))
                .message("Preferences retrieved successfully")
                .timestamp(LocalDateTime.now())
                .build();
    }

    @Transactional
    public ProfileResponse updatePreferences(Long userId, Map<String, Object> preferences) {
        try {
            UserPreferences userPrefs = preferencesRepository.findByUserId(userId)
                    .orElseGet(() -> {
                        UserPreferences newPrefs = new UserPreferences();
                        newPrefs.setUserId(userId);
                        return newPrefs;
                    });

            if (preferences.containsKey("emailNotifications")) {
                userPrefs.setEmailNotifications(Boolean.parseBoolean(preferences.get("emailNotifications").toString()));
            }
            if (preferences.containsKey("smsNotifications")) {
                userPrefs.setSmsNotifications(Boolean.parseBoolean(preferences.get("smsNotifications").toString()));
            }
            if (preferences.containsKey("language")) {
                userPrefs.setLanguage(preferences.get("language").toString());
            }
            if (preferences.containsKey("timezone")) {
                userPrefs.setTimezone(preferences.get("timezone").toString());
            }
            if (preferences.containsKey("theme")) {
                userPrefs.setTheme(preferences.get("theme").toString());
            }

            preferencesRepository.save(userPrefs);
            logActivity(userId, "PREFERENCES_UPDATE", "User updated preferences");

            return ProfileResponse.builder()
                    .userId(userId)
                    .preferences(getPreferencesMap(userId))
                    .message("Preferences updated successfully")
                    .timestamp(LocalDateTime.now())
                    .build();

        } catch (Exception e) {
            log.error("Error updating preferences for user {}: {}", userId, e.getMessage());
            logFailureToRecoveryService("profile-service", "UPDATE_PREFERENCES",
                    userId.toString(), preferences.toString(), e.getMessage());
            throw new RuntimeException("Failed to update preferences", e);
        }
    }

    // =======================
    // Private helpers
    // =======================

    private UserProfile createProfileFromRequest(Long userId, ProfileRequest request) {
        UserProfile profile = new UserProfile();
        profile.setUserId(userId);
        return updateProfileFromRequest(profile, request);
    }

    private UserProfile updateProfileFromRequest(UserProfile profile, ProfileRequest request) {
        if (request.getFullName() != null) profile.setFullName(request.getFullName());
        if (request.getPhoneNumber() != null) profile.setPhoneNumber(request.getPhoneNumber());
        if (request.getAddress() != null) profile.setAddress(request.getAddress());
        if (request.getDateOfBirth() != null) profile.setDateOfBirth(request.getDateOfBirth());
        if (request.getProfilePictureUrl() != null) profile.setProfilePictureUrl(request.getProfilePictureUrl());
        return profile;
    }

    private void ensurePreferencesExist(Long userId) {
        preferencesRepository.findByUserId(userId).orElseGet(() -> {
            UserPreferences prefs = new UserPreferences();
            prefs.setUserId(userId);
            return preferencesRepository.save(prefs);
        });
    }

    private Map<String, Object> getPreferencesMap(Long userId) {
        return preferencesRepository.findByUserId(userId)
                .map(prefs -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("emailNotifications", prefs.getEmailNotifications());
                    map.put("smsNotifications", prefs.getSmsNotifications());
                    map.put("language", prefs.getLanguage());
                    map.put("timezone", prefs.getTimezone());
                    map.put("theme", prefs.getTheme());
                    return map;
                })
                .orElse(new HashMap<>());
    }

    private ProfileResponse createResponse(UserProfile profile, String message) {
        return ProfileResponse.builder()
                .id(profile.getId())
                .userId(profile.getUserId())
                .fullName(profile.getFullName())
                .phoneNumber(profile.getPhoneNumber())
                .address(profile.getAddress())
                .dateOfBirth(profile.getDateOfBirth())
                .profilePictureUrl(profile.getProfilePictureUrl())
                .preferences(getPreferencesMap(profile.getUserId()))
                .message(message)
                .timestamp(LocalDateTime.now())
                .build();
    }

    private void logActivity(Long userId, String activityType, String description) {
        try {
            ActivityLog activity = new ActivityLog();
            activity.setUserId(userId);
            activity.setActivityType(activityType);
            activity.setDescription(description);
            activity.setIpAddress(httpServletRequest.getRemoteAddr());
            activity.setUserAgent(httpServletRequest.getHeader("User-Agent"));
            activityRepository.save(activity);
        } catch (Exception e) {
            log.warn("Failed to log activity for user {}: {}", userId, e.getMessage());
        }
    }

    private void logFailureToRecoveryService(String serviceName, String operationType,
                                             String userId, String requestData, String errorMessage) {
        try {
            String recoveryServiceUrl = "http://recovery-service:8082/api/recovery/log-failure";

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            Map<String, String> failureData = new HashMap<>();
            failureData.put("serviceName", serviceName);
            failureData.put("operationType", operationType);
            failureData.put("requestData", "userId=" + userId + ", data=" + requestData);
            failureData.put("errorMessage", errorMessage);

            String requestBody;
            try {
                requestBody = objectMapper.writeValueAsString(failureData);
            } catch (JsonProcessingException e) {
                requestBody = String.format(
                        "{\"serviceName\":\"%s\",\"operationType\":\"%s\",\"requestData\":\"%s\",\"errorMessage\":\"%s\"}",
                        serviceName, operationType, "userId=" + userId, errorMessage
                );
            }

            HttpEntity<String> entity = new HttpEntity<>(requestBody, headers);
            ResponseEntity<String> response = restTemplate.exchange(recoveryServiceUrl, HttpMethod.POST, entity, String.class);

            if (response.getStatusCode().is2xxSuccessful()) {
                log.info("Logged failure to recovery service for user: {}", userId);
            } else {
                log.warn("Failed to log failure to recovery service. Status: {}", response.getStatusCode());
            }

        } catch (ResourceAccessException | HttpClientErrorException e) {
            log.error("Recovery service unavailable or error: {}", e.getMessage());
        } catch (Exception e) {
            log.error("Failed to log failure to recovery service: {}", e.getMessage());
        }
    }
}
