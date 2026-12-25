package com.codewithhimanshu.currency.entity;

import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import javax.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "rn_exchange_rate")
public class ExchangeRate {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "from_currency", nullable = false, length = 3)
	private String fromCurrency;

	@Column(name = "to_currency", nullable = false, length = 3)
	private String toCurrency;

	// 18 integer digits + 6 decimal for precision
	@Column(name = "rate", nullable = false, precision = 18, scale = 6)
	private BigDecimal rate;

	// MANUAL or AUTOMATIC
	@Column(name = "source", length = 20)
	private String source = "MANUAL";

	@Column(name = "rate_type", length = 20)
	private String rateType = "MANUAL"; // MANUAL or AUTOMATIC

	@Column(name = "effective_date")
	private LocalDate effectiveDate;

	@Column(name = "effective_from")
	private LocalDate effectiveFrom;

	@Column(name = "effective_to")
	private LocalDate effectiveTo;

	@Column(name = "status", length = 20)
	private String status = "ACTIVE"; // ACTIVE, INACTIVE, EXPIRED, SCHEDULED

	@Column(name = "notes", length = 500)
	private String notes;

	// When this rate was locked / replaced — null means currently active
	@Column(name = "expired_at")
	private LocalDateTime expiredAt;

	@Column(name = "account_id")
	private Long accountId;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;
}