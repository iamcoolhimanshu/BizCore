package com.codewithhimanshu.airuleengine.entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "ai_workflow_master")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AiWorkflowMaster {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "workflow_code", unique = true, nullable = false, length = 100)
	private String workflowCode;
	@Column(name = "workflow_name", nullable = false, length = 200)
	private String workflowName;
	@Column(columnDefinition = "TEXT")
	private String description;
	@Column(name = "entity_type", length = 50)
	private String entityType;
	@Column(name = "workflow_steps_json", columnDefinition = "TEXT")
	private String workflowStepsJson;
	@Column(name = "post_execution_action_json", columnDefinition = "TEXT")
	private String postExecutionActionJson;
	@Column(name = "is_active", length = 1)
	private String isActive = "Y";
	@Column(name = "created_at")
	private LocalDateTime createdAt;
	@Column(name = "updated_at")
	private LocalDateTime updatedAt;

	@Column(name = "account_id")
	private Long accountId;

	@PrePersist
	public void prePersist() {
		createdAt = updatedAt = LocalDateTime.now();
	}

	@PreUpdate
	public void preUpdate() {
		updatedAt = LocalDateTime.now();
	}
}
