package com.userrecovery.recovery.repository;

import com.userrecovery.recovery.entity.FailedOperation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface FailedOperationRepository extends JpaRepository<FailedOperation, Long> {

    List<FailedOperation> findByServiceName(String serviceName);

    List<FailedOperation> findByStatus(String status);

    @Query("SELECT f FROM FailedOperation f WHERE f.status = 'PENDING' AND f.nextRetryTime <= :now ORDER BY f.createdAt ASC")
    List<FailedOperation> findPendingOperations(@Param("now") LocalDateTime now);

    @Query("SELECT f FROM FailedOperation f WHERE f.serviceName = :serviceName AND f.status IN ('PENDING', 'RETRYING')")
    List<FailedOperation> findActiveOperationsByService(@Param("serviceName") String serviceName);

    @Query("SELECT f FROM FailedOperation f ORDER BY f.createdAt DESC")
    List<FailedOperation> findAllByOrderByCreatedAtDesc();

    long countByServiceName(String serviceName);

    long countByStatus(String status);
}