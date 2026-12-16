package com.realnet.calendar.repository;

import com.realnet.calendar.entity.CalendarAssignmentHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CalendarAssignmentHistoryRepository extends JpaRepository<CalendarAssignmentHistory, Long> {
    List<CalendarAssignmentHistory> findByAccountIdOrderByPerformedAtDesc(Long accountId);
    List<CalendarAssignmentHistory> findByEntityTypeAndEntityIdAndAccountIdOrderByPerformedAtDesc(String entityType, Long entityId, Long accountId);
    List<CalendarAssignmentHistory> findByEntityTypeAndEntityIdOrderByPerformedAtDesc(String entityType, Long entityId);
}
