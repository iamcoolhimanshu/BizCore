package com.codewithhimanshu.leadscore.entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;
import com.codewithhimanshu.demo.Entity.Extension;

@Entity
@Table(name = "decision_log")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DecisionLog extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "contact_id")
	private Integer contactId;

	@Column(name = "lead_id")
	private Integer leadId;

	@Column(name = "score")
	private Integer score;

	// STOP_SEQUENCE / CREATE_CRM_LEAD / CONTINUE / DROP
	@Column(name = "decision", length = 100)
	private String decision;

	@Column(name = "triggered_actions", columnDefinition = "TEXT")
	private String triggeredActions; // JSON array

	@Column(name = "timestamp")
	private LocalDateTime timestamp;
}