package com.codewithhimanshu.deals.repository;

import com.codewithhimanshu.deals.entity.DealTimeline;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DealTimelineRepository extends JpaRepository<DealTimeline, Long> {

	List<DealTimeline> findByDealIdOrderByOccurredAtDesc(Integer dealId);

	List<DealTimeline> findByDealIdAndTypeOrderByOccurredAtDesc(Integer dealId, String type);

	List<DealTimeline> findByDealIdAndRefId(Integer dealId, Long refId);

	List<DealTimeline> findByWfExecFlagIsNull();

	List<DealTimeline> findByEntityAndSubEntityAndAction(String entity, String subEntity, String action);

	@Query("SELECT t FROM DealTimeline t WHERE t.wfExecFlag IS NULL AND t.entity = :entity")
	List<DealTimeline> findPendingByEntity(String entity);
}