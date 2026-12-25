package com.codewithhimanshu.leadscraping.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "lead_activity")
@JsonIgnoreProperties(ignoreUnknown = true)
public class LeadActivity {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long activityId;

	@Column(name = "lead_id", nullable = false)
	private Integer leadId;

	// CALL, EMAIL, NOTE, STATUS_CHANGE, ASSIGNMENT, MEETING, CONVERSION
	@Column(name = "activity_type", length = 40)
	private String activityType;

	@Column(name = "notes", columnDefinition = "TEXT")
	private String notes;

	@Column(name = "created_by", length = 200)
	private String createdBy;

	@Column(name = "org_id")
	private Long orgId;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;
}
