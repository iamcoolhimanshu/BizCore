package com.codewithhimanshu.alerts.repository;

import com.codewithhimanshu.alerts.entity.Alert;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface AlertRepository extends JpaRepository<Alert, Integer> {

	List<Alert> findByAccountId(Long accountId);

	List<Alert> findByUserIdAndAccountId(Integer userId, Long accountId);

	List<Alert> findByStatusAndAccountId(String status, Long accountId);

	List<Alert> findBySeverityAndAccountId(String severity, Long accountId);

	List<Alert> findByContactIdOrderByCreatedAtDesc(Integer contactId);

	List<Alert> findByLeadIdOrderByCreatedAtDesc(Integer leadId);

	List<Alert> findByCampaignIdOrderByCreatedAtDesc(Integer campaignId);

	List<Alert> findByTypeAndAccountId(String type, Long accountId);

	@Query("SELECT COUNT(a) > 0 FROM Alert a " + "WHERE a.contactId = :contactId AND a.type = :type "
			+ "AND a.status = 'UNREAD' " + "AND (a.cooldownUntil IS NULL OR a.cooldownUntil > :now)")
	boolean existsActiveCooldown(@Param("contactId") Integer contactId, @Param("type") String type,
			@Param("now") LocalDateTime now);

	@Query("SELECT a FROM Alert a " + "WHERE a.escalated = false " + "AND a.status = 'UNREAD' "
			+ "AND a.severity IN ('HIGH','CRITICAL') " + "AND a.createdAt <= :threshold "
			+ "AND a.accountId = :accountId")
	List<Alert> findEscalationCandidates(@Param("threshold") LocalDateTime threshold,
			@Param("accountId") Long accountId);

	boolean existsByContactIdAndTypeAndStatus(Integer contactId, String type, String status);
}