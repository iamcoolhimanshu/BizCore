package com.codewithhimanshu.leadscraping.repository;

import com.codewithhimanshu.leadscraping.entity.LeadCollectionJob;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface LeadCollectionJobRepository extends JpaRepository<LeadCollectionJob, Long> {

	List<LeadCollectionJob> findByOrgIdOrderByCreatedAtDesc(Long orgId);

	List<LeadCollectionJob> findByOrgIdAndSourceTypeOrderByCreatedAtDesc(Long orgId, String sourceType);

	List<LeadCollectionJob> findByOrgIdAndStatus(Long orgId, String status);

	java.util.Optional<LeadCollectionJob> findByExternalRunId(String externalRunId);

	// --- LeadScrapingScheduler support (Missing Features doc, section 1) ---

	/** FAILED jobs that are due for an automatic retry (retryCount < maxRetries). */
	List<LeadCollectionJob> findByStatusAndNextRetryTimeLessThanEqual(String status, LocalDateTime now);

	/** Recurring jobs (scheduleCron set, isRecurring true) that the scheduler owns. */
	List<LeadCollectionJob> findByIsRecurringTrueAndScheduleCronIsNotNull();

	/** RUNNING jobs stuck past a timeout window (worker crashed / never called back). */
	List<LeadCollectionJob> findByStatusAndStartedAtLessThan(String status, LocalDateTime cutoff);
}
