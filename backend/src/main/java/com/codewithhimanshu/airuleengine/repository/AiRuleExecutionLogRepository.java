package com.codewithhimanshu.airuleengine.repository;

import com.codewithhimanshu.airuleengine.entity.AiRuleExecutionLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AiRuleExecutionLogRepository extends JpaRepository<AiRuleExecutionLog, Long> {
	List<AiRuleExecutionLog> findByRuleIdOrderByCreatedAtDesc(Long ruleId);

	List<AiRuleExecutionLog> findByEntityTypeAndEntityIdOrderByCreatedAtDesc(String entityType, Long entityId);

	List<AiRuleExecutionLog> findByExecutionStatus(String status);

	long countByExecutionStatus(String status);
}