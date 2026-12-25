package com.codewithhimanshu.timezone.entity;

import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "rn_timezone_preference", uniqueConstraints = @UniqueConstraint(name = "UK_tz_user", columnNames = {
		"user_id" }))
public class TimezonePreference {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "user_id", nullable = false)
	private Long userId;

	// IANA timezone id e.g. Asia/Kolkata
	@Column(name = "timezone", nullable = false, length = 100)
	private String timezone = "Asia/Kolkata";

	@Column(name = "date_format", length = 40)
	private String dateFormat = "dd-MM-yyyy";

	// "12" = 12 hour, "24" = 24 hour
	@Column(name = "time_format", length = 10)
	private String timeFormat = "12";

	// monday / sunday / saturday
	@Column(name = "first_day_of_week", length = 20)
	private String firstDayOfWeek = "monday";

	@Column(name = "account_id")
	private Long accountId;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;

	@UpdateTimestamp
	@Column(name = "updated_at")
	private LocalDateTime updatedAt;
}
