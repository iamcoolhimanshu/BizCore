package com.codewithhimanshu.deals.entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "timeline")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DealTimeline {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	private Integer dealId;

	@Column(nullable = false, length = 50)
	private String type;

	/** Short heading: "Task Added", "Call Logged", etc. */
	@Column(length = 200)
	private String title;

	/** Human-readable detail line */
	@Column(columnDefinition = "TEXT")
	private String description;

	/** Who did this action (owner / createdBy) */
	@Column(length = 200)
	private String performedBy;

	/** When the event actually happened (used for sorting) */
	private LocalDateTime occurredAt;

	/** ID of the source record (task id / call id / note id ...) */
	private Long refId;

	/**
	 * Extra context: stage name, priority, status, grand total etc.
	 */
	@Column(columnDefinition = "TEXT")
	private String meta;

	/** Record insert time (auto-set) */
	private LocalDateTime createdAt;

	@Column(length = 20)
	private String entity;

	@Column(name = "sub_entity", length = 50)
	private String subEntity;

	@Column(length = 20)
	private String action;

	@Column(name = "rules_applied", columnDefinition = "TEXT")
	private String rulesApplied;

	@Column(name = "wf_exec_flag", length = 1)
	private String wfExecFlag;

	@PrePersist
	public void prePersist() {
		if (this.createdAt == null)
			this.createdAt = LocalDateTime.now();
		if (this.occurredAt == null)
			this.occurredAt = LocalDateTime.now();
		// entity is always "deal" for DealTimeline — default if not set
		if (this.entity == null)
			this.entity = "deal";
	}
}