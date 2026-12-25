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
@Table(name = "lead_collaboration_activity_logs")
public class LeadCollaborationActivityLog {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "account_id")
	private Long accountId;

	@Column(name = "workspace_id", nullable = false)
	private Long workspaceId;

	@Column(name = "lead_id")
	private Long leadId;

	@Column(name = "opportunity_id")
	private Long opportunityId;

	@Column(name = "user_id")
	private Long userId;

	@Column(name = "user_name", length = 150)
	private String userName;

	@Column(name = "user_designation", length = 150)
	private String userDesignation;

	@Column(name = "user_email", length = 255)
	private String userEmail;

	@Column(name = "activity_type", length = 100) // "LOGIN", "VIEW_WORKSPACE", "VIEW_DOCUMENT", "DOWNLOAD_DOCUMENT", "VIEW_PRESENTATION", "REQUEST_RESCHEDULE", "ACCEPT_MEETING", "REGISTER_STAKEHOLDER", "VIEW_COMPANY_PORTFOLIO"
	private String activityType;

	@Column(name = "document_id")
	private Long documentId;

	@Column(name = "document_name", length = 255)
	private String documentName;

	@Column(name = "duration_seconds")
	private Integer durationSeconds = 0;

	@Column(name = "source", length = 100)
	private String source = "Customer Collaboration Portal";

	@Column(name = "device_info", length = 255)
	private String deviceInfo = "Chrome / Windows";

	@Column(name = "signal_type", length = 100) // "BUYING_SIGNAL", "COMMERCIAL_SIGNAL", "INTEREST_SIGNAL", "STAKEHOLDER_SIGNAL", "RISK_SIGNAL", "NORMAL"
	private String signalType = "NORMAL";

	@Column(name = "signal_result", length = 255) // e.g. "🔥 Strong Proposal Interest", "💰 Commercial Engagement Detected", "🟢 Customer Active"
	private String signalResult;

	@Column(name = "view_count")
	private Integer viewCount = 1;

	@Column(name = "details", columnDefinition = "TEXT")
	private String details;

	@Column(name = "timestamp")
	private LocalDateTime timestamp = LocalDateTime.now();
}
