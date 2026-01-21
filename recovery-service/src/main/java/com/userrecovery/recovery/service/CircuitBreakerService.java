package com.userrecovery.recovery.service;

import com.userrecovery.recovery.entity.CircuitBreakerState;
import com.userrecovery.recovery.repository.CircuitBreakerStateRepository;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Slf4j
public class CircuitBreakerService {

    private final CircuitBreakerStateRepository circuitBreakerStateRepository;
    private final CircuitBreakerRegistry circuitBreakerRegistry;

    private static final int FAILURE_THRESHOLD = 5;
    private static final int SUCCESS_THRESHOLD = 3;
    private static final int TIMEOUT_SECONDS = 30;

    public boolean isServiceAvailable(String serviceName) {
        CircuitBreakerState state = getOrCreateState(serviceName);

        if ("OPEN".equals(state.getState())) {
            // Check if timeout has passed
            if (state.getLastStateChange().plusSeconds(TIMEOUT_SECONDS).isBefore(LocalDateTime.now())) {
                // Move to HALF_OPEN
                state.setState("HALF_OPEN");
                state.setFailureCount(0);
                state.setSuccessCount(0);
                state.setLastStateChange(LocalDateTime.now());
                circuitBreakerStateRepository.save(state);
                log.info("Circuit breaker for {} moved to HALF_OPEN", serviceName);
                return true;
            }
            return false;
        }

        return true;
    }

    @Transactional
    public void recordFailure(String serviceName) {
        CircuitBreakerState state = getOrCreateState(serviceName);

        if ("HALF_OPEN".equals(state.getState())) {
            // One failure in HALF_OPEN goes back to OPEN
            state.setState("OPEN");
            state.setFailureCount(0);
            state.setSuccessCount(0);
            state.setLastStateChange(LocalDateTime.now());
            circuitBreakerStateRepository.save(state);
            log.warn("Circuit breaker for {} moved back to OPEN", serviceName);
            return;
        }

        state.setFailureCount(state.getFailureCount() + 1);

        if (state.getFailureCount() >= FAILURE_THRESHOLD && "CLOSED".equals(state.getState())) {
            state.setState("OPEN");
            state.setLastStateChange(LocalDateTime.now());
            log.warn("Circuit breaker for {} moved to OPEN ({} failures)",
                    serviceName, state.getFailureCount());
        }

        circuitBreakerStateRepository.save(state);
    }

    @Transactional
    public void recordSuccess(String serviceName) {
        CircuitBreakerState state = getOrCreateState(serviceName);

        if ("HALF_OPEN".equals(state.getState())) {
            state.setSuccessCount(state.getSuccessCount() + 1);

            if (state.getSuccessCount() >= SUCCESS_THRESHOLD) {
                state.setState("CLOSED");
                state.setFailureCount(0);
                state.setSuccessCount(0);
                log.info("Circuit breaker for {} moved to CLOSED ({} successes)",
                        serviceName, state.getSuccessCount());
            }
        } else if ("CLOSED".equals(state.getState())) {
            // Reset failure count on consecutive successes
            if (state.getFailureCount() > 0) {
                state.setFailureCount(0);
            }
        }

        circuitBreakerStateRepository.save(state);
    }

    private CircuitBreakerState getOrCreateState(String serviceName) {
        return circuitBreakerStateRepository.findByServiceName(serviceName)
                .orElseGet(() -> {
                    CircuitBreakerState newState = new CircuitBreakerState();
                    newState.setServiceName(serviceName);
                    newState.setState("CLOSED");
                    newState.setFailureCount(0);
                    newState.setSuccessCount(0);
                    newState.setSuccessThreshold(SUCCESS_THRESHOLD);
                    newState.setLastStateChange(LocalDateTime.now());
                    return circuitBreakerStateRepository.save(newState);
                });
    }

    public CircuitBreaker.State getResilience4jState(String serviceName) {
        try {
            CircuitBreaker circuitBreaker = circuitBreakerRegistry.circuitBreaker(serviceName);
            return circuitBreaker.getState();
        } catch (Exception e) {
            log.warn("No circuit breaker found for service: {}", serviceName);
            return CircuitBreaker.State.CLOSED;
        }
    }
}