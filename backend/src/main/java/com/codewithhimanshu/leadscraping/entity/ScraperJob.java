package com.codewithhimanshu.leadscraping.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "scraper_job")
@JsonIgnoreProperties(ignoreUnknown = true)
public class ScraperJob {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "config_id", nullable = false)
	private Long configId;

	@Column(name = "source_name", length = 200)
	private String sourceName;

	@Column(name = "start_time")
	private LocalDateTime startTime;

	@Column(name = "end_time")
	private LocalDateTime endTime;

	@Column(name = "status", length = 30)
	private String status = "QUEUED";

	@Column(name = "records_found")
	private Integer recordsFound = 0;

	@Column(name = "records_created")
	private Integer recordsCreated = 0;

	@Column(name = "records_failed")
	private Integer recordsFailed = 0;

	@Column(name = "error_message", columnDefinition = "TEXT")
	private String errorMessage;

	@Column(name = "triggered_by", length = 100)
	private String triggeredBy;

	@Column(name = "org_id")
	private Long orgId;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;
}
