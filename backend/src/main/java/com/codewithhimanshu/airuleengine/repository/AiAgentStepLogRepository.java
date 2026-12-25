package com.codewithhimanshu.airuleengine.repository;

import com.codewithhimanshu.airuleengine.entity.AiAgentStepLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AiAgentStepLogRepository extends JpaRepository<AiAgentStepLog, Long> {
	List<AiAgentStepLog> findByExecutionLogIdOrderBySeqNo(Long executionLogId);
}
