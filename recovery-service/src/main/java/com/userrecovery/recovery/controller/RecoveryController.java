package com.userrecovery.recovery.controller;

import com.userrecovery.recovery.dto.RecoveryRequest;
import com.userrecovery.recovery.dto.RecoveryResponse;
import com.userrecovery.recovery.entity.FailedOperation;
import com.userrecovery.recovery.service.RecoveryManagerService;
import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/recovery")
@RequiredArgsConstructor
@Slf4j
public class RecoveryController {

    private final RecoveryManagerService recoveryManagerService;
    private final CircuitBreakerRegistry circuitBreakerRegistry;


    @PostMapping("/log-failure")
    public ResponseEntity<RecoveryResponse> logFailure(@RequestBody RecoveryRequest request) {
        log.info("Logging failure for service: {}, operation: {}",
                request.getServiceName(), request.getOperationType());

        recoveryManagerService.logFailedOperation(
                request.getServiceName(),
                request.getOperationType(),
                request.getRequestData(),
                request.getErrorMessage()
        );

        return ResponseEntity.ok(new RecoveryResponse(
                "Failure logged successfully",
                "PENDING",
                null
        ));
    }

    @GetMapping("/failed-operations")
    public ResponseEntity<List<FailedOperation>> getFailedOperations() {
        List<FailedOperation> operations = recoveryManagerService.getAllFailedOperations();
        return ResponseEntity.ok(operations);
    }

    @GetMapping("/failed-operations/{serviceName}")
    public ResponseEntity<List<FailedOperation>> getFailedOperationsByService(
            @PathVariable String serviceName) {
        List<FailedOperation> operations = recoveryManagerService.getFailedOperationsByService(serviceName);
        return ResponseEntity.ok(operations);
    }

    @PostMapping("/retry/{operationId}")
    public ResponseEntity<RecoveryResponse> retryOperation(@PathVariable Long operationId) {
        boolean success = recoveryManagerService.manualRetry(operationId);

        if (success) {
            return ResponseEntity.ok(new RecoveryResponse(
                    "Operation retried successfully",
                    "RETRYING",
                    null
            ));
        } else {
            return ResponseEntity.badRequest().body(new RecoveryResponse(
                    "Failed to retry operation",
                    "FAILED",
                    null
            ));
        }
    }

    @GetMapping("/health")
    public ResponseEntity<RecoveryResponse> healthCheck() {
        return ResponseEntity.ok(new RecoveryResponse(
                "Recovery service is healthy and operational",
                "OPERATIONAL",
                System.currentTimeMillis()
        ));
    }

    @GetMapping("/circuit-breakers")
    public ResponseEntity<Map<String, Object>> getCircuitBreakerStates() {
        Map<String, Object> states = recoveryManagerService.getCircuitBreakerStates();
        return ResponseEntity.ok(states);
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getRecoveryStats() {
        Map<String, Object> stats = recoveryManagerService.getRecoveryStats();
        return ResponseEntity.ok(stats);
    }
}