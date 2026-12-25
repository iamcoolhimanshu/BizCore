package com.codewithhimanshu.leadscraping.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "lead_collection_job", indexes = { @Index(name = "idx_lcj_org_status", columnList = "org_id, status"),
		@Index(name = "idx_lcj_source_type", columnList = "source_type"),
		@Index(name = "idx_lcj_created_at", columnList = "created_at"),
		@Index(name = "idx_lcj_next_retry", columnList = "next_retry_time"),
		@Index(name = "idx_lcj_schedule_cron", columnList = "schedule_cron") })
@JsonIgnoreProperties(ignoreUnknown = true)
public class LeadCollectionJob {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	// GOOGLE_MAPS, INDIAMART, JUSTDIAL, YELLOW_PAGES, COMPANY_WEBSITE, LINKEDIN,
	// CSV_IMPORT, API
	@Column(name = "source_type", nullable = false, length = 40)
	private String sourceType;

	// KEYWORD, CITY, CATEGORY, EVENT_ATTENDEES, POST_ENGAGEMENT, PROFILE_SEARCH
	@Column(name = "collection_mode", length = 40)
	private String collectionMode;

	@Column(name = "keyword", length = 300)
	private String keyword;

	@Column(name = "category", length = 150)
	private String category;

	@Column(name = "city", length = 150)
	private String city;

	@Column(name = "state", length = 150)
	private String state;

	@Column(name = "country", length = 150)
	private String country;

	// How many leads the user asked for, e.g. "100 Google Map leads"
	@Column(name = "number_of_leads")
	private Integer numberOfLeads;

	// For LinkedIn-style jobs: the event / post / search-results URL to mine
	@Column(name = "target_url", length = 2000)
	private String targetUrl;

	@Column(name = "engagement_type", length = 30)
	private String engagementType; // ATTENDEES, COMMENTS, LIKES, CONNECTIONS

	// QUEUED, RUNNING, CAPTCHA_REQUIRED, COMPLETED, FAILED, CANCELLED
	@Column(name = "status", length = 30)
	private String status = "QUEUED";

	@Column(name = "captcha_required")
	private Boolean captchaRequired = false;

	@Column(name = "captcha_resolved")
	private Boolean captchaResolved = false;

	@Column(name = "records_found")
	private Integer recordsFound = 0;

	@Column(name = "records_created")
	private Integer recordsCreated = 0;

	@Column(name = "records_failed")
	private Integer recordsFailed = 0;

	@Column(name = "error_message", columnDefinition = "TEXT")
	private String errorMessage;

	@Column(name = "schedule_cron", length = 100)
	private String scheduleCron;

	@Column(name = "is_recurring")
	private Boolean isRecurring = false;

	// Last time the scheduler queued a run for this recurring job (used to avoid
	// double-firing).
	@Column(name = "last_triggered_at")
	private LocalDateTime lastTriggeredAt;

	// --- Retry / scheduler bookkeeping (Missing Features doc, section 1) ---
	@Column(name = "retry_count")
	private Integer retryCount = 0;

	@Column(name = "max_retries")
	private Integer maxRetries = 3;

	@Column(name = "next_retry_time")
	private LocalDateTime nextRetryTime;

	@Column(name = "execution_duration_ms")
	private Long executionDuration;

	@Column(name = "failure_reason", columnDefinition = "TEXT")
	private String failureReason;

	@Column(name = "external_run_id", length = 150)
	private String externalRunId;

	@Column(name = "triggered_by", length = 100)
	private String triggeredBy;

	@Column(name = "started_at")
	private LocalDateTime startedAt;

	@Column(name = "completed_at")
	private LocalDateTime completedAt;

	@Column(name = "org_id")
	private Long orgId;

	@Column(name = "databank_id")
	private Long databankId;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;
}