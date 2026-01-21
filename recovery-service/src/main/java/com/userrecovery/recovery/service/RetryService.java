package com.userrecovery.recovery.service;

import com.userrecovery.recovery.entity.FailedOperation;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.*;
import org.springframework.retry.annotation.Backoff;
import org.springframework.retry.annotation.Retryable;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class RetryService {

    private final RestTemplate restTemplate;

    @Retryable(
            retryFor = {HttpServerErrorException.class, ResourceAccessException.class},
            maxAttempts = 3,
            backoff = @Backoff(delay = 1000, multiplier = 2)
    )
    public boolean retryOperation(FailedOperation operation) {
        log.info("Executing retry for operation {}: {} - {}",
                operation.getId(), operation.getServiceName(), operation.getOperationType());

        // Simulate retry logic - In real implementation, this would call the actual service
        switch (operation.getServiceName()) {
            case "auth-service":
                return retryAuthServiceOperation(operation);
            case "profile-service":
                return retryProfileServiceOperation(operation);
            default:
                return retryGenericOperation(operation);
        }
    }

    private boolean retryAuthServiceOperation(FailedOperation operation) {
        // Simulate auth service retry logic
        try {
            // Parse request data and retry
            log.info("Retrying auth service operation: {}", operation.getOperationType());

            // Simulate success based on retry count (for demo purposes)
            // In real implementation, make actual HTTP call
            return operation.getRetryCount() < 2 || Math.random() > 0.3;

        } catch (Exception e) {
            log.error("Auth service retry failed: {}", e.getMessage());
            throw new RuntimeException("Auth service retry failed", e);
        }
    }

    private boolean retryProfileServiceOperation(FailedOperation operation) {
        // Simulate profile service retry logic
        try {
            log.info("Retrying profile service operation: {}", operation.getOperationType());

            // Simulate API call
            // String url = "http://profile-service:8083" + parseEndpointFromRequest(operation);
            // ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.POST,
            //     createHttpEntity(operation.getRequestData()), String.class);

            // For demo, simulate based on retry count
            return operation.getRetryCount() < 2 || Math.random() > 0.4;

        } catch (Exception e) {
            log.error("Profile service retry failed: {}", e.getMessage());
            throw new RuntimeException("Profile service retry failed", e);
        }
    }

    private boolean retryGenericOperation(FailedOperation operation) {
        try {
            log.info("Retrying generic operation for service: {}", operation.getServiceName());

            // Generic retry logic
            // Parse the request and make appropriate call

            // For demo, simulate success
            Thread.sleep(100); // Simulate processing time

            return Math.random() > 0.5; // 50% success rate for demo

        } catch (Exception e) {
            log.error("Generic retry failed: {}", e.getMessage());
            throw new RuntimeException("Retry failed", e);
        }
    }

    private HttpEntity<String> createHttpEntity(String requestData) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        return new HttpEntity<>(requestData, headers);
    }

    private String parseEndpointFromRequest(FailedOperation operation) {
        // Parse endpoint from request data
        // This is a simplified example
        if (operation.getOperationType().contains("CREATE")) {
            return "/api/profile";
        } else if (operation.getOperationType().contains("UPDATE")) {
            return "/api/profile/{id}";
        }
        return "/api/profile";
    }
}