package com.codewithhimanshu.Fees.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "rn_fee_structure")
public class FeeStructure_t {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	/** Human-readable name, e.g. "Standard Monthly Royalty" */
	@Column(name = "structure_name", nullable = false, length = 200)
	private String structureName;

	/** Short code, e.g. "SMR-2024" */
	@Column(name = "structure_code", length = 50)
	private String structureCode;

	/** FK → rn_fee_type.id — the fee type this structure applies */
	@Column(name = "fee_type_id", nullable = false)
	private Long feeTypeId;

	/** Denormalised for display */
	@Column(name = "fee_type_name", length = 200)
	private String feeTypeName;

	/**
	 * Billing frequency / cycle: MONTHLY | QUARTERLY | HALF_YEARLY | ANNUALLY |
	 * ONE_TIME | PER_TRANSACTION
	 */
	@Column(name = "billing_cycle", nullable = false, length = 30)
	private String billingCycle;

	/**
	 * Day-of-period when invoice is raised: e.g. 1 = 1st of each period, 28 = 28th,
	 * -1 = last day Ignored for ONE_TIME / PER_TRANSACTION cycles.
	 */
	@Column(name = "billing_day")
	private Integer billingDay = 1;

	/**
	 * Number of days after invoice date before it becomes due. e.g. 15 = net-15
	 */
	@Column(name = "due_days")
	private Integer dueDays = 15;

	/**
	 * Whether the scheduler should auto-generate invoices for this structure. When
	 * false, admin must click "Generate Invoice" manually.
	 */
	@JsonProperty("isAutoGenerate")
	@Column(name = "is_auto_generate")
	private Boolean isAutoGenerate = true;

	/**
	 * Effective start / end date for this structure. Scheduler skips structures
	 * outside this window.
	 */
	@Column(name = "effective_from")
	private LocalDate effectiveFrom;

	@Column(name = "effective_to")
	private LocalDate effectiveTo;

	/** Optional description / notes */
	@Column(name = "description", length = 1000)
	private String description;

	@JsonProperty("isActive")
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