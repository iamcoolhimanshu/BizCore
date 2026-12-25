package com.codewithhimanshu.calendar.repository;

import com.codewithhimanshu.calendar.entity.LocationException;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface LocationExceptionRepository extends JpaRepository<LocationException, Long> {
    List<LocationException> findByAccountIdOrderByStartDateTimeDesc(Long accountId);
    List<LocationException> findAllByOrderByStartDateTimeDesc();

    @Query("SELECT e FROM LocationException e WHERE " +
           "(:accountId IS NULL OR e.accountId = :accountId) AND " +
           "e.status IN ('ACTIVE', 'UPCOMING') AND " +
           "(:locationId IS NULL OR e.locationId = :locationId) AND " +
           "e.startDateTime <= :checkTime AND e.endDateTime >= :checkTime")
    List<LocationException> findActiveAtTime(
            @Param("accountId") Long accountId,
            @Param("locationId") Long locationId,
            @Param("checkTime") LocalDateTime checkTime);
}
