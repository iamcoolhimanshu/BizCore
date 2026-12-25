package com.codewithhimanshu.leadcollaboration.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "lead_collaboration_meetings")
public class LeadCollaborationMeeting {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "account_id")
	private Long accountId;

	@Column(name = "workspace_id", nullable = false)
	private Long workspaceId;

	@Column(name = "title", length = 255, nullable = false)
	private String title;

	@Column(name = "activity_type", length = 100) // "Requirement Discussion", "Technical Presentation", "Proposal Discussion", "Commercial Discussion", "Final Decision", "Follow-up"
	private String activityType = "Requirement Discussion";

	@Column(name = "scheduled_start_time")
	private LocalDateTime scheduledStartTime;

	@Column(name = "scheduled_end_time")
	private LocalDateTime scheduledEndTime;

	@Column(name = "status", length = 50) // "Planned", "Completed", "Reschedule Requested", "Accepted", "Cancelled"
	private String status = "Planned";

	@Column(name = "visibility", length = 50) // "Internal Only", "Customer Visible"
	private String visibility = "Customer Visible";

	@Column(name = "requested_new_time")
	private LocalDateTime requestedNewTime;

	@Column(name = "reschedule_reason", columnDefinition = "TEXT")
	private String rescheduleReason;

	@Column(name = "requested_by_user_name", length = 150)
	private String requestedByUserName;

	@Column(name = "created_by")
	private Long createdBy;

	@Column(name = "updated_by")
	private Long updatedBy;

	@Column(name = "created_at")
	private LocalDateTime createdAt = LocalDateTime.now();

	@Column(name = "updated_at")
	private LocalDateTime updatedAt = LocalDateTime.now();
}
