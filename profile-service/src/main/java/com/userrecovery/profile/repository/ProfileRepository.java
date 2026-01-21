package com.userrecovery.profile.repository;

import com.userrecovery.profile.entity.UserProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ProfileRepository extends JpaRepository<UserProfile, Long> {

    Optional<UserProfile> findByUserId(Long userId);

    boolean existsByUserId(Long userId);

    @Query("SELECT p FROM UserProfile p LEFT JOIN FETCH p.preferences WHERE p.userId = :userId")
    Optional<UserProfile> findByUserIdWithPreferences(@Param("userId") Long userId);

    void deleteByUserId(Long userId);
}