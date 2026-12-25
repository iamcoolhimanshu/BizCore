package com.codewithhimanshu.currency.entity;

import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "rn_currency_audit")
public class CurrencyAuditLog {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	// "CREATE", "UPDATE", "DELETE", "BASE_CURRENCY_CHANGE", "LEAD", "DEAL", etc.
	@Column(name = "action", length = 50)
	private String action;

	// "CURRENCY_MASTER", "EXCHANGE_RATE", "LEAD", "DEAL", "QUOTE", "INVOICE", "SALES_ORDER", "RETURN"
	@Column(name = "entity_type", length = 30)
	private String entityType;

	@Column(name = "entity_id")
	private Long entityId;

	@Column(name = "old_value", length = 1000)
	private String oldValue;

	@Column(name = "new_value", length = 1000)
	private String newValue;

	@Column(name = "old_currency", length = 3)
	private String oldCurrency;

	@Column(name = "new_currency", length = 3)
	private String newCurrency;

	@Column(name = "old_rate", precision = 18, scale = 6)
	private java.math.BigDecimal oldRate;

	@Column(name = "new_rate", precision = 18, scale = 6)
	private java.math.BigDecimal newRate;

	// DEFAULT = auto from customer/lead; OVERRIDE = user changed it
	@Column(name = "change_source", length = 20)
	private String changeSource;

	@Column(name = "changed_by", length = 100)
	private String changedBy;

	@Column(name = "account_id")
	private Long accountId;

	@CreationTimestamp
	@Column(name = "changed_at", updatable = false)
	private LocalDateTime changedAt;
}