package com.userrecovery.recovery.repository;

import com.userrecovery.recovery.entity.RecoveryLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RecoveryLogRepository extends JpaRepository<RecoveryLog, Long> {

    List<RecoveryLog> findByOperationIdOrderByAttemptTimeDesc(Long operationId);

    @Query("SELECT r FROM RecoveryLog r WHERE r.operation.serviceName = :serviceName ORDER BY r.attemptTime DESC")
    List<RecoveryLog> findByServiceName(@Param("serviceName") String serviceName);

    long countByOperationId(Long operationId);

    @Query("SELECT COUNT(r) FROM RecoveryLog r WHERE r.status = 'SUCCESS' AND r.operation.id = :operationId")
    long countSuccessfulAttempts(@Param("operationId") Long operationId);
}