package com.codewithhimanshu.calendar.entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDate;
import com.codewithhimanshu.demo.Entity.Extension;

@Entity
@Table(name = "holiday_calendar")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Holiday extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "holiday_code", length = 60)
	private String holidayCode;

	@Column(name = "name", nullable = false, length = 255)
	private String name;

	@Column(name = "company_id")
	private Integer companyId;

	@Column(name = "company_name", length = 200)
	private String companyName;

	@Column(name = "calendar_id")
	private Long calendarId;

	@Column(name = "calendar_name", length = 200)
	private String calendarName;

	@Column(name = "calendar_year")
	private Integer calendarYear;

	@Column(name = "holiday_date", nullable = false)
	private LocalDate holidayDate;

	@Column(name = "start_date")
	private LocalDate startDate;

	@Column(name = "end_date")
	private LocalDate endDate;

	@Column(name = "day_duration_type", length = 30)
	private String dayDurationType = "FULL_DAY"; // FULL_DAY, HALF_DAY

	@Column(name = "half_day_session", length = 30)
	private String halfDaySession; // MORNING, AFTERNOON

	@Column(name = "holiday_type", length = 50)
	private String holidayType = "PUBLIC";

	@Column(name = "country", length = 100)
	private String country;

	@Column(name = "state", length = 100)
	private String state;

	@Column(name = "city", length = 100)
	private String city;

	@Column(name = "location_id")
	private Long locationId;

	@Column(name = "applicable_location", length = 200)
	private String applicableLocation = "ALL";

	@Column(name = "branch", length = 150)
	private String branch;

	@Column(name = "department", length = 150)
	private String department;

	@Column(name = "resolved_timezone", length = 100)
	private String resolvedTimezone;

	@Column(name = "recurrence", length = 40)
	private String recurrence = "NONE";

	@Column(name = "effective_status", length = 30)
	private String effectiveStatus = "EFFECTIVE"; // EFFECTIVE, DRAFT, EXPIRED

	@Column(name = "status", length = 30)
	private String status = "ACTIVE";

	@Column(name = "description", length = 500)
	private String description;
}