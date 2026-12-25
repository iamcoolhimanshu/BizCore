package com.codewithhimanshu.leadscraping.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "scraper_config")
@JsonIgnoreProperties(ignoreUnknown = true)
public class ScraperConfig {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "source_name", nullable = false, length = 200)
	private String sourceName;

	@Column(name = "allowed_domains", length = 1000)
	private String allowedDomains;

	@Column(name = "parser_type", length = 50)
	private String parserType;

	@Column(name = "selectors", columnDefinition = "TEXT")
	private String selectors;

	@Column(name = "schedule", length = 100)
	private String schedule;

	@Column(name = "rate_limit", nullable = false)
	private Integer rateLimit = 30;

	@Column(name = "active_flag", nullable = false)
	private Boolean activeFlag = false;

	@Column(name = "notes", columnDefinition = "TEXT")
	private String notes;

	@Column(name = "org_id")
	private Long orgId;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;

	@UpdateTimestamp
	@Column(name = "updated_at")
	private LocalDateTime updatedAt;
}
