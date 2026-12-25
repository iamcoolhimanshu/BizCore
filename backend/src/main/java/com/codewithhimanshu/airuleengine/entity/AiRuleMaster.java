package com.codewithhimanshu.airuleengine.entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "ai_rule_master")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AiRuleMaster {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "rule_code", unique = true, nullable = false, length = 100)
	private String ruleCode;
	@Column(name = "rule_name", nullable = false, length = 200)
	private String ruleName;
	@Column(columnDefinition = "TEXT")
	private String description;
	@Column(name = "entity_type", length = 50)
	private String entityType;
	@Column(name = "trigger_source", length = 50)
	private String triggerSource = "scheduler";
	@Column(name = "trigger_event_type", length = 100)
	private String triggerEventType;
	@Column(name = "trigger_ageing_minutes")
	private Integer triggerAgeingMinutes;
	@Column(name = "condition_json", columnDefinition = "TEXT")
	private String conditionJson;
	@Column(name = "workflow_id")
	private Long workflowId;
	@Column(name = "run_frequency_minutes")
	private Integer runFrequencyMinutes = 300;
	@Column(name = "post_workflow_action_json", columnDefinition = "TEXT")
	private String postWorkflowActionJson;
	@Column(name = "active_flag", length = 1)
	private String activeFlag = "Y";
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
