package com.codewithhimanshu.leadscraping.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "lead_assignment")
@JsonIgnoreProperties(ignoreUnknown = true)
public class LeadAssignment {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long assignmentId;

	@Column(name = "lead_id", nullable = false)
	private Integer leadId;

	@Column(name = "user_id", nullable = false)
	private Long userId;

	@Column(name = "user_name", length = 200)
	private String userName;

	// ASSIGNED, ACCEPTED, IN_PROGRESS, REASSIGNED, CLOSED
	@Column(name = "status", length = 30)
	private String status = "ASSIGNED";

	@Column(name = "assigned_by", length = 200)
	private String assignedBy;

	@Column(name = "assigned_date")
	private LocalDateTime assignedDate;

	@Column(name = "org_id")
	private Long orgId;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;
}
