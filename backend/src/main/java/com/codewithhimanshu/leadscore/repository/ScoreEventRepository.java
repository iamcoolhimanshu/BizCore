package com.codewithhimanshu.leadscore.repository;

import com.codewithhimanshu.leadscore.entity.ScoreEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ScoreEventRepository extends JpaRepository<ScoreEvent, Integer> {
	List<ScoreEvent> findByContactIdOrderByTimestampDesc(Integer contactId);

	List<ScoreEvent> findByLeadIdOrderByTimestampDesc(Integer leadId);

	List<ScoreEvent> findByContactIdAndEventType(Integer contactId, String eventType);
}