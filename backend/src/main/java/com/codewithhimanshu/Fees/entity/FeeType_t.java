package com.codewithhimanshu.Fees.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "rn_fee_type", uniqueConstraints = {
		@UniqueConstraint(name = "UK_fee_code_account", columnNames = { "fee_code", "account_id" }) })
public class FeeType_t {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "fee_code", length = 50)
	private String feeCode;

	@Column(name = "fee_name", nullable = false, length = 200)
	private String feeName;

	// ROYALTY | MARKETING | PENALTY | SERVICE | SUBSCRIPTION | TRAINING
	@Column(name = "fee_category", length = 50)
	private String feeCategory;

	// PERCENTAGE | FIXED | SLAB
	@Column(name = "calculation_type", length = 30)
	private String calculationType;

	@Column(name = "rate")
	private Double rate;

	@Column(name = "frequency", length = 30)
	private String frequency;

	@Column(name = "description", length = 500)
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