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
@Table(name = "lead_collaboration_signals")
public class LeadCollaborationSignal {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "account_id")
	private Long accountId;

	@Column(name = "workspace_id", nullable = false)
	private Long workspaceId;

	@Column(name = "signal_category", length = 100) // "Interest Signal", "Buying Signal", "Risk Signal", "Expansion Signal"
	private String signalCategory;

	@Column(name = "severity", length = 50) // "Low", "Medium", "High", "Critical"
	private String severity = "Medium";

	@Column(name = "title", length = 255, nullable = false)
	private String title;

	@Column(name = "description", columnDefinition = "TEXT")
	private String description;

	@Column(name = "recommended_action", columnDefinition = "TEXT")
	private String recommendedAction;

	@Column(name = "status", length = 50) // "Active", "Acknowledged", "Dismissed"
	private String status = "Active";

	@Column(name = "timestamp")
	private LocalDateTime timestamp = LocalDateTime.now();
}
