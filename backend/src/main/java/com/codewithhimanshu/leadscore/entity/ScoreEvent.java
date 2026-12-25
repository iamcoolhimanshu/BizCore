package com.codewithhimanshu.leadscore.entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;
import com.codewithhimanshu.demo.Entity.Extension;

@Entity
@Table(name = "score_event")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ScoreEvent extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "contact_id")
	private Integer contactId;

	@Column(name = "lead_id")
	private Integer leadId;

	// OPEN / CLICK / REPLY / NO_ENGAGEMENT
	@Column(name = "event_type", length = 50)
	private String eventType;

	@Column(name = "score_delta")
	private Integer scoreDelta;

	@Column(name = "source", length = 100)
	// EMAIL / WHATSAPP / CAMPAIGN
	private String source;

	@Column(name = "reference_id", length = 100)
	private String referenceId;

	@Column(name = "timestamp")
	private LocalDateTime timestamp;
}