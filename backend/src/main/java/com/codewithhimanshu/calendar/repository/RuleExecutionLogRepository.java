package com.codewithhimanshu.calendar.repository;

import com.codewithhimanshu.calendar.entity.RuleExecutionLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RuleExecutionLogRepository extends JpaRepository<RuleExecutionLog, Long> {
	List<RuleExecutionLog> findByAccountIdOrderByTimestampDesc(Long accountId);

	List<RuleExecutionLog> findByEventTypeAndAccountId(String eventType, Long accountId);

	List<RuleExecutionLog> findByReasonAndAccountId(String reason, Long accountId);
}