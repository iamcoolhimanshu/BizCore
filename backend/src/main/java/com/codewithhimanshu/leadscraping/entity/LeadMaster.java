package com.codewithhimanshu.leadscraping.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

/**
 * The deduplicated, validated "single source of truth" record recommended by the HLD:
 *
 *   RawLeadCapture -> Validation -> LeadMaster -> Assignment -> Campaign Automation -> Lead Conversion -> Customer
 *
 * A LeadMaster row is promoted from a {@link RawLeadCapture} once it passes validation.
 * It is what the Duplicate Detection Engine ({@link LeadDuplicateRule} / DuplicateLeadService)
 * checks new captures against, and it is the record that Lead Enrichment, Export Services and
 * Campaign Automation (Phase 2/3) operate on, instead of every module reaching back into the
 * raw capture table directly.
 */
@Data
@Entity
@Table(name = "lead_master",
	uniqueConstraints = {
		@UniqueConstraint(name = "uk_lead_master_org_email", columnNames = { "org_id", "email" }),
		@UniqueConstraint(name = "uk_lead_master_org_phone", columnNames = { "org_id", "phone" }),
		@UniqueConstraint(name = "uk_lead_master_org_website", columnNames = { "org_id", "website" })
	},
	indexes = {
		@Index(name = "idx_lm_city", columnList = "city"),
		@Index(name = "idx_lm_industry", columnList = "industry"),
		@Index(name = "idx_lm_source_type", columnList = "source_type"),
		@Index(name = "idx_lm_created_at", columnList = "created_at"),
		@Index(name = "idx_lm_status", columnList = "status")
	})
@JsonIgnoreProperties(ignoreUnknown = true)
public class LeadMaster {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "company_name", length = 255)
	private String companyName;

	@Column(name = "contact_name", length = 255)
	private String contactName;

	@Column(name = "email", length = 255)
	private String email;

	@Column(name = "phone", length = 50)
	private String phone;

	@Column(name = "website", length = 500)
	private String website;

	@Column(name = "industry", length = 150)
	private String industry;

	@Column(name = "city", length = 150)
	private String city;

	@Column(name = "state", length = 150)
	private String state;

	@Column(name = "country", length = 150)
	private String country;

	@Column(name = "lead_score")
	private Integer leadScore;

	// NEW, VALIDATED, ENRICHED, ASSIGNED, IN_CAMPAIGN, CONVERTED, REJECTED
	@Column(name = "status", length = 30)
	private String status = "NEW";

	@Column(name = "verified")
	private Boolean verified = false;

	@Column(name = "duplicate_flag")
	private Boolean duplicateFlag = false;

	// Which existing LeadMaster this one was flagged as a duplicate of, if any.
	@Column(name = "duplicate_of_id")
	private Long duplicateOfId;

	// Which rule matched when duplicateFlag was set - useful for the review UI.
	@Column(name = "matched_duplicate_rule", length = 100)
	private String matchedDuplicateRule;

	// Provenance back to the raw capture that produced this master record.
	@Column(name = "raw_lead_capture_id")
	private Long rawLeadCaptureId;

	@Column(name = "source_type", length = 40)
	private String sourceType;

	// Set once this LeadMaster has been converted into a CRM Leads record (Lead Conversion Pipeline).
	@Column(name = "converted_lead_id")
	private Integer convertedLeadId;

	@Column(name = "converted_at")
	private LocalDateTime convertedAt;

	@Column(name = "org_id")
	private Long orgId;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;

	@UpdateTimestamp
	@Column(name = "updated_at")
	private LocalDateTime updatedAt;
}
