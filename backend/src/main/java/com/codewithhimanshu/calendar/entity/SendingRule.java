package com.codewithhimanshu.calendar.entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDate;
import com.codewithhimanshu.demo.Entity.Extension;

@Entity
@Table(name = "sending_rule")
@Data
@EqualsAndHashCode(callSuper = false)
@NoArgsConstructor
@AllArgsConstructor
public class SendingRule extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "rule_code", length = 60)
	private String ruleCode;

	@Column(name = "rule_name", length = 150)
	private String ruleName;

	// EMAIL / SMS / WHATSAPP / ALL
	@Column(name = "channel", length = 50)
	private String channel;

	// e.g. "06:00"
	@Column(name = "allowed_start_time", length = 10)
	private String allowedStartTime;

	// e.g. "20:00"
	@Column(name = "allowed_end_time", length = 10)
	private String allowedEndTime;

	// Comma-separated: MONDAY,TUESDAY,...
	@Column(name = "allowed_days", length = 255)
	private String allowedDays;

	// Comma-separated: SUNDAY,SATURDAY
	@Column(name = "restricted_days", length = 255)
	private String restrictedDays;

	@Column(name = "timezone_source", length = 40)
	private String timezoneSource = "GLOBAL"; // GLOBAL, COMPANY, LOCATION, OVERRIDE

	// IANA timezone e.g. Asia/Kolkata
	@Column(name = "default_timezone", length = 100)
	private String defaultTimezone;

	@Column(name = "holiday_behaviour", length = 30)
	private String holidayBehaviour = "BLOCK"; // BLOCK, ALLOW, OVERRIDE

	@Column(name = "effective_from")
	private LocalDate effectiveFrom;

	@Column(name = "effective_to")
	private LocalDate effectiveTo;

	@Column(name = "company_id")
	private Integer companyId;

	@Column(name = "location_id")
	private Long locationId;

	@Column(name = "active")
	private Boolean active = true;
}