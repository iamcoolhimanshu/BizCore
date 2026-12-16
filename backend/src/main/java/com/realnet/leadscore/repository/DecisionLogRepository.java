package com.realnet.leadscore.repository;

import com.realnet.leadscore.entity.DecisionLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DecisionLogRepository extends JpaRepository<DecisionLog, Integer> {
	List<DecisionLog> findByContactIdOrderByTimestampDesc(Integer contactId);

	List<DecisionLog> findByLeadIdOrderByTimestampDesc(Integer leadId);

	List<DecisionLog> findByAccountId(Long accountId);
}