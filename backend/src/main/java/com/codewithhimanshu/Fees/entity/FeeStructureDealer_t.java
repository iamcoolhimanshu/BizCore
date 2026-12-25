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
@Table(name = "rn_fee_structure_dealer", uniqueConstraints = {
		@UniqueConstraint(name = "UK_structure_dealer", columnNames = { "fee_structure_id", "dealer_id",
				"account_id" }) })
public class FeeStructureDealer_t {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "fee_structure_id", nullable = false)
	private Long feeStructureId;

	/** Denormalised for display */
	@Column(name = "fee_structure_name", length = 200)
	private String feeStructureName;

	/** FK → Dealer.id */
	@Column(name = "dealer_id", nullable = false)
	private Long dealerId;

	/** Denormalised dealer name */
	@Column(name = "dealer_name", length = 200)
	private String dealerName;

	/**
	 * Override amount for this specific dealer. If null, the rate from FeeType_t is
	 * used.
	 */
	@Column(name = "custom_amount")
	private Double customAmount;

	/** Date from which this attachment is effective */
	@Column(name = "effective_from")
	private LocalDate effectiveFrom;

	/** Date until which this attachment is active (null = indefinite) */
	@Column(name = "effective_to")
	private LocalDate effectiveTo;

	@Column(name = "last_billed_period", length = 20)
	private String lastBilledPeriod;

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