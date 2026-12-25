package com.codewithhimanshu.currency.entity;

import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "rn_currency_master", uniqueConstraints = @UniqueConstraint(name = "UK_currency_code_account", columnNames = {
		"code", "account_id" }))
public class CurrencyMaster {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	// ISO 4217 code e.g. USD, INR, EUR
	@Column(name = "code", nullable = false, length = 3)
	private String code;

	@Column(name = "name", nullable = false, length = 100)
	private String name;

	@Column(name = "symbol", length = 10)
	private String symbol;

	@Column(name = "decimal_precision")
	private Integer decimalPrecision = 2;

	@Column(name = "numeric_code", length = 3)
	private String numericCode;

	@Column(name = "symbol_position", length = 10)
	private String symbolPosition = "BEFORE"; // BEFORE or AFTER

	@Column(name = "rounding_rule", length = 20)
	private String roundingRule = "HALF_UP"; // HALF_UP, HALF_EVEN, FLOOR, CEIL

	// TRUE = this is the system/reporting base currency
	@Column(name = "is_base_currency")
	private Boolean isBaseCurrency = false;

	@Column(name = "is_active")
	private Boolean isActive = true;

	// Multi-tenant scope
	@Column(name = "account_id")
	private Long accountId;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;

	@UpdateTimestamp
	@Column(name = "updated_at")
	private LocalDateTime updatedAt;
}