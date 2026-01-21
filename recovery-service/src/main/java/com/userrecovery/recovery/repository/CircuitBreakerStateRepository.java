package com.userrecovery.recovery.repository;

import com.userrecovery.recovery.entity.CircuitBreakerState;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CircuitBreakerStateRepository extends JpaRepository<CircuitBreakerState, Long> {

    Optional<CircuitBreakerState> findByServiceName(String serviceName);

    Optional<CircuitBreakerState> findByServiceNameAndState(String serviceName, String state);
}