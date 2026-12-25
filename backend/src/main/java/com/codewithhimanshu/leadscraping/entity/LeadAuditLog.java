package com.codewithhimanshu.leadscraping.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

/**
 * Missing Features doc, section 6 (Audit Logs).
 * Tracks: Lead Created, Lead Updated, Lead Deleted, Export Generated, Duplicate Removed.
 */
@Data
@Entity
@Table(name = "lead_audit_log", indexes = {
		@Index(name = "idx_lal_lead_id", columnList = "lead_id"),
		@Index(name = "idx_lal_action", columnList = "action"),
		@Index(name = "idx_lal_performed_at", columnList = "performed_at"),
		@Index(name = "idx_lal_org_id", columnList = "org_id")
})
@JsonIgnoreProperties(ignoreUnknown = true)
public class LeadAuditLog {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "lead_id")
	private Long leadId;

	// LEAD_CREATED, LEAD_UPDATED, LEAD_DELETED, EXPORT_GENERATED, DUPLICATE_REMOVED
	@Column(name = "action", length = 50, nullable = false)
	private String action;

	@Column(name = "old_value", columnDefinition = "TEXT")
	private String oldValue;

	@Column(name = "new_value", columnDefinition = "TEXT")
	private String newValue;

	@Column(name = "performed_by")
	private Long performedBy;

	@Column(name = "performed_by_name", length = 150)
	private String performedByName;

	@Column(name = "org_id")
	private Long orgId;

	@CreationTimestamp
	@Column(name = "performed_at", updatable = false)
	private LocalDateTime performedAt;
}
