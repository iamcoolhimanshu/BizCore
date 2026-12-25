package com.codewithhimanshu.Webhook.repository;

import com.codewithhimanshu.Webhook.entity.WebhookDeliveryLog_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WebhookDeliveryLog_Repository extends JpaRepository<WebhookDeliveryLog_t, Long> {

	List<WebhookDeliveryLog_t> findByAccountIdOrderByTriggeredAtDesc(Long accountId);

	List<WebhookDeliveryLog_t> findByWebhookIdOrderByTriggeredAtDesc(Long webhookId);

	List<WebhookDeliveryLog_t> findByAccountIdAndDeliveryStatusOrderByTriggeredAtDesc(Long accountId, String deliveryStatus);

	long countByAccountId(Long accountId);

	long countByAccountIdAndDeliveryStatus(Long accountId, String deliveryStatus);

	@Query("SELECT l FROM WebhookDeliveryLog_t l WHERE (:accountId IS NULL OR l.accountId = :accountId) ORDER BY l.triggeredAt DESC")
	List<WebhookDeliveryLog_t> findRecentLogs(@Param("accountId") Long accountId);

	@Query("SELECT l FROM WebhookDeliveryLog_t l WHERE (:accountId IS NULL OR l.accountId = :accountId) AND l.deliveryStatus IN ('FAILED', 'PENDING_RETRY', 'DEAD_LETTER') ORDER BY l.triggeredAt DESC")
	List<WebhookDeliveryLog_t> findFailedAlerts(@Param("accountId") Long accountId);
}

