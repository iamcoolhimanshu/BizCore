package com.codewithhimanshu.calendar.repository;

import com.codewithhimanshu.calendar.entity.EngineerException;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface EngineerExceptionRepository extends JpaRepository<EngineerException, Long> {
    List<EngineerException> findByAccountIdOrderByStartDateTimeDesc(Long accountId);
    List<EngineerException> findAllByOrderByStartDateTimeDesc();
    Optional<EngineerException> findBySourceAndReferenceRecordId(String source, Long referenceRecordId);

    @Query("SELECT e FROM EngineerException e WHERE " +
           "(:accountId IS NULL OR e.accountId = :accountId) AND " +
           "e.engineerId = :engineerId AND " +
           "e.status IN ('ACTIVE', 'UPCOMING') AND " +
           "e.startDateTime <= :checkTime AND e.endDateTime >= :checkTime")
    List<EngineerException> findActiveForEngineerAtTime(
            @Param("accountId") Long accountId,
            @Param("engineerId") Long engineerId,
            @Param("checkTime") LocalDateTime checkTime);
}
