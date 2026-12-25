package com.codewithhimanshu.i18n.entity;

import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "rn_locale_config", uniqueConstraints = @UniqueConstraint(name = "UK_locale_account", columnNames = {
		"locale_code", "account_id" }))
public class LocaleConfig {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "locale_code", nullable = false, length = 10)
	private String localeCode;

	@Column(name = "language_name", nullable = false, length = 100)
	private String languageName;

	@Column(name = "native_name", length = 100)
	private String nativeName;

	@Column(name = "currency_code", length = 3)
	private String currencyCode;

	@Column(name = "timezone", length = 50)
	private String timezone;

	@Column(name = "date_format", length = 30)
	private String dateFormat;

	@Column(name = "time_format", length = 30)
	private String timeFormat;

	@Column(name = "decimal_separator", length = 1)
	private String decimalSeparator = ".";

	@Column(name = "thousands_separator", length = 1)
	private String thousandsSeparator = ",";

	@Column(name = "is_rtl")
	private Boolean isRtl = false;

	@Column(name = "is_default")
	private Boolean isDefault = false;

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
