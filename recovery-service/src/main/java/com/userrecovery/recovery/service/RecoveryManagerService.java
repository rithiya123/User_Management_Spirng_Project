package com.userrecovery.recovery.service;

import com.userrecovery.recovery.entity.CircuitBreakerState;
import com.userrecovery.recovery.entity.FailedOperation;
import com.userrecovery.recovery.entity.RecoveryLog;
import com.userrecovery.recovery.repository.*;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class RecoveryManagerService {

    private final FailedOperationRepository failedOperationRepository;
    private final RecoveryLogRepository recoveryLogRepository;
    private final CircuitBreakerStateRepository circuitBreakerStateRepository;
    private final CircuitBreakerService circuitBreakerService;
    private final RetryService retryService;
    private final CircuitBreakerRegistry circuitBreakerRegistry;

    @Transactional
    public void logFailedOperation(String serviceName, String operationType,
                                   String requestData, String errorMessage) {

        FailedOperation operation = new FailedOperation();
        operation.setServiceName(serviceName);
        operation.setOperationType(operationType);
        operation.setRequestData(requestData);
        operation.setErrorMessage(errorMessage);
        operation.setStatus("PENDING");
        operation.setNextRetryTime(LocalDateTime.now().plusMinutes(1)); // First retry after 1 minute

        failedOperationRepository.save(operation);
        log.info("Logged failed operation: {} for service: {} - Error: {}",
                operationType, serviceName, errorMessage);
    }

    @Scheduled(fixedDelay = 30000) // Run every 30 seconds
    @Transactional
    public void processPendingOperations() {
        List<FailedOperation> pendingOperations = failedOperationRepository
                .findPendingOperations(LocalDateTime.now());

        if (pendingOperations.isEmpty()) {
            return;
        }

        log.info("Processing {} pending operations", pendingOperations.size());

        for (FailedOperation operation : pendingOperations) {
            try {
                if (circuitBreakerService.isServiceAvailable(operation.getServiceName())) {
                    retryOperation(operation);
                } else {
                    log.warn("Circuit breaker OPEN for service: {}. Operation {} delayed.",
                            operation.getServiceName(), operation.getId());
                    operation.setNextRetryTime(LocalDateTime.now().plusMinutes(5));
                    failedOperationRepository.save(operation);
                }
            } catch (Exception e) {
                log.error("Error processing operation {}: {}", operation.getId(), e.getMessage());
            }
        }
    }

    @Transactional
    public boolean manualRetry(Long operationId) {
        return failedOperationRepository.findById(operationId)
                .map(operation -> {
                    try {
                        return retryOperation(operation);
                    } catch (Exception e) {
                        log.error("Manual retry failed for operation {}: {}", operationId, e.getMessage());
                        return false;
                    }
                })
                .orElse(false);
    }

    private boolean retryOperation(FailedOperation operation) {
        log.info("Retrying operation {} for service {} (Attempt {}/{})",
                operation.getId(), operation.getServiceName(),
                operation.getRetryCount() + 1, operation.getMaxRetries());

        operation.setRetryCount(operation.getRetryCount() + 1);
        operation.setStatus("RETRYING");
        failedOperationRepository.save(operation);

        RecoveryLog logEntry = new RecoveryLog();
        logEntry.setOperation(operation);
        logEntry.setAttemptNumber(operation.getRetryCount());
        logEntry.setStatus("ATTEMPTING");

        boolean success = false;
        String errorMessage = null;

        try {
            success = retryService.retryOperation(operation);

            if (success) {
                operation.setStatus("COMPLETED");
                logEntry.setStatus("SUCCESS");
                logEntry.setResponseData("Operation recovered successfully");
                circuitBreakerService.recordSuccess(operation.getServiceName());
                log.info("Successfully recovered operation {} for service {}",
                        operation.getId(), operation.getServiceName());
            } else {
                if (operation.getRetryCount() >= operation.getMaxRetries()) {
                    operation.setStatus("FAILED");
                    logEntry.setStatus("FAILED");
                    logEntry.setErrorMessage("Max retries exceeded");
                    log.warn("Failed to recover operation {} after {} attempts",
                            operation.getId(), operation.getMaxRetries());
                } else {
                    operation.setStatus("PENDING");
                    operation.setNextRetryTime(LocalDateTime.now().plusMinutes(
                            Math.min(operation.getRetryCount() * 5, 30))); // Exponential backoff
                    logEntry.setStatus("FAILED");
                    logEntry.setErrorMessage("Retry failed, will retry later");
                    log.info("Retry failed for operation {}, will retry at {}",
                            operation.getId(), operation.getNextRetryTime());
                }
                circuitBreakerService.recordFailure(operation.getServiceName());
            }
        } catch (Exception e) {
            errorMessage = e.getMessage();
            log.error("Error during retry operation {}: {}", operation.getId(), errorMessage);

            if (operation.getRetryCount() >= operation.getMaxRetries()) {
                operation.setStatus("FAILED");
                logEntry.setStatus("FAILED");
            } else {
                operation.setStatus("PENDING");
                operation.setNextRetryTime(LocalDateTime.now().plusMinutes(5));
                logEntry.setStatus("FAILED");
            }
            logEntry.setErrorMessage(errorMessage);
            circuitBreakerService.recordFailure(operation.getServiceName());
        }

        recoveryLogRepository.save(logEntry);
        failedOperationRepository.save(operation);

        return success;
    }

    public List<FailedOperation> getAllFailedOperations() {
        return failedOperationRepository.findAllByOrderByCreatedAtDesc();
    }

    public List<FailedOperation> getFailedOperationsByService(String serviceName) {
        return failedOperationRepository.findByServiceName(serviceName);
    }

    public List<RecoveryLog> getRecoveryLogs(Long operationId) {
        return recoveryLogRepository.findByOperationIdOrderByAttemptTimeDesc(operationId);
    }

    public Map<String, Object> getCircuitBreakerStates() {
        Map<String, Object> states = new HashMap<>();
        List<CircuitBreakerState> allStates = circuitBreakerStateRepository.findAll();

        allStates.forEach(state -> {
            Map<String, Object> stateInfo = new HashMap<>();
            stateInfo.put("state", state.getState());
            stateInfo.put("failureCount", state.getFailureCount());
            stateInfo.put("successCount", state.getSuccessCount());
            stateInfo.put("lastStateChange", state.getLastStateChange());
            states.put(state.getServiceName(), stateInfo);
        });

        return states;
    }

    public Map<String, Object> getRecoveryStats() {
        Map<String, Object> stats = new HashMap<>();

        long totalOperations = failedOperationRepository.count();
        long pendingOperations = failedOperationRepository.countByStatus("PENDING");
        long completedOperations = failedOperationRepository.countByStatus("COMPLETED");
        long failedOperations = failedOperationRepository.countByStatus("FAILED");

        stats.put("totalOperations", totalOperations);
        stats.put("pendingOperations", pendingOperations);
        stats.put("completedOperations", completedOperations);
        stats.put("failedOperations", failedOperations);
        stats.put("successRate", totalOperations > 0 ?
                (double) completedOperations / totalOperations * 100 : 0);

        return stats;
    }
}