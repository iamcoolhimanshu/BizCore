package com.codewithhimanshu.i18n.entity;

import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "rn_exchange_scheduler_config")
public class ExchangeRateSchedulerConfig {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "priority", nullable = false)
	private Integer priority;

	@Column(name = "provider_name", nullable = false, length = 100)
	private String providerName;

	@Column(name = "api_url", length = 512)
	private String apiUrl;

	@Column(name = "api_key", length = 256)
	private String apiKey;

	@Column(name = "cron_expression", length = 100)
	private String cronExpression = "0 0 6 * * *";

	@Column(name = "last_fetched_at")
	private LocalDateTime lastFetchedAt;

	@Column(name = "last_status", length = 20)
	private String lastStatus = "PENDING";

	@Column(name = "last_error", length = 1024)
	private String lastError;

	@Column(name = "is_active")
	private Boolean isActive = true;

	@Column(name = "account_id")
	private Long accountId;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;

	@UpdateTimestamp
	@Column(name = "updated_at")
	private LocalDateTime updatedAt;
}
