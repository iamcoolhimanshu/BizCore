package com.codewithhimanshu.calendar.entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;
import com.codewithhimanshu.demo.Entity.Extension;

@Entity
@Table(name = "rule_execution_log")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class RuleExecutionLog extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	/** EMAIL / WHATSAPP */
	@Column(name = "event_type", length = 50)
	private String eventType;

	/** Original scheduled time before rule enforcement */
	@Column(name = "scheduled_time")
	private LocalDateTime scheduledTime;

	/** Final adjusted send time after holiday/window/timezone check */
	@Column(name = "adjusted_time")
	private LocalDateTime adjustedTime;

	/** Why it was adjusted: HOLIDAY / RESTRICTED_DAY / OUTSIDE_WINDOW / ALLOWED */
	@Column(name = "reason", length = 100)
	private String reason;

	/** Contact or recipient reference */
	@Column(name = "recipient_email", length = 255)
	private String recipientEmail;

	@Column(name = "timezone", length = 100)
	private String timezone;

	/** When this log entry was created */
	@Column(name = "timestamp")
	private LocalDateTime timestamp;

	@PrePersist
	public void prePersist() {
		this.timestamp = LocalDateTime.now();
	}
}