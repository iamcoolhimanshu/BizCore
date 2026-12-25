package com.codewithhimanshu.alerts.repository;

import com.codewithhimanshu.alerts.entity.NotificationLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface NotificationLogRepository extends JpaRepository<NotificationLog, Integer> {

	List<NotificationLog> findByAlertId(Integer alertId);

	List<NotificationLog> findByStatus(String status);

	@Query("SELECT n FROM NotificationLog n WHERE n.status = 'FAILED' AND n.retryCount < n.maxRetries")
	List<NotificationLog> findRetryEligible();
}