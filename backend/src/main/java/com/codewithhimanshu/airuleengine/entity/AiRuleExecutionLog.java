package com.codewithhimanshu.airuleengine.entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "ai_rule_execution_log")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AiRuleExecutionLog {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "rule_id")
	private Long ruleId;
	@Column(name = "entity_type", length = 50)
	private String entityType;
	@Column(name = "entity_id")
	private Long entityId;
	@Column(name = "trigger_event_id")
	private Long triggerEventId;
	@Column(name = "workflow_id")
	private Long workflowId;
	@Column(name = "execution_status", length = 20)
	private String executionStatus = "PENDING";
	@Column(name = "execution_started_at")
	private LocalDateTime executionStartedAt;
	@Column(name = "execution_completed_at")
	private LocalDateTime executionCompletedAt;
	@Column(name = "steps_executed")
	private Integer stepsExecuted = 0;
	@Column(name = "failure_reason", columnDefinition = "TEXT")
	private String failureReason;
	@Column(name = "summary_output", columnDefinition = "TEXT")
	private String summaryOutput;
	@Column(name = "created_at")
	private LocalDateTime createdAt;

	@PrePersist
	public void prePersist() {
		createdAt = LocalDateTime.now();
	}
}
