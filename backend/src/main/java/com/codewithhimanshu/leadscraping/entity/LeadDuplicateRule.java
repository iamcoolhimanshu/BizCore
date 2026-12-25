package com.codewithhimanshu.leadscraping.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

/**
 * Configurable rule for the Duplicate Detection Engine (HLD section 2/3).
 * Rules are evaluated in ascending {@code priority} order (1 = checked first); the first
 * enabled rule that matches an existing {@link LeadMaster} wins.
 */
@Data
@Entity
@Table(name = "lead_duplicate_rule")
@JsonIgnoreProperties(ignoreUnknown = true)
public class LeadDuplicateRule {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "rule_name", nullable = false, length = 150)
	private String ruleName;

	// EMAIL, PHONE, WEBSITE, COMPANY_NAME
	@Column(name = "rule_type", nullable = false, length = 30)
	private String ruleType;

	@Column(name = "priority", nullable = false)
	private Integer priority = 100;

	@Column(name = "enabled", nullable = false)
	private Boolean enabled = true;

	// EXACT or FUZZY (fuzzy = normalized/case-insensitive, punctuation-stripped comparison)
	@Column(name = "match_type", length = 20)
	private String matchType = "EXACT";

	@Column(name = "description", length = 500)
	private String description;

	// Null = applies to every tenant's default rule set; otherwise scoped to one org.
	@Column(name = "org_id")
	private Long orgId;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;
}
