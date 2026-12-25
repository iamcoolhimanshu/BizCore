package com.codewithhimanshu.airuleengine.entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "ai_agent_step_log")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AiAgentStepLog {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "execution_log_id")
	private Long executionLogId;
	@Column(name = "seq_no")
	private Integer seqNo;
	@Column(name = "agent_id")
	private Long agentId;
	@Column(name = "step_type", length = 20)
	private String stepType;
	@Column(name = "input_snapshot", columnDefinition = "TEXT")
	private String inputSnapshot;
	@Column(name = "output_snapshot", columnDefinition = "TEXT")
	private String outputSnapshot;
	@Column(name = "status", length = 20)
	private String status;
	@Column(name = "created_at")
	private LocalDateTime createdAt;

	@PrePersist
	public void prePersist() {
		createdAt = LocalDateTime.now();
	}
}
