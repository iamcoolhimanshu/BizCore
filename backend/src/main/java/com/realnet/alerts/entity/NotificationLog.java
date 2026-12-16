package com.realnet.alerts.entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;
import com.realnet.demo.Entity.Extension;

@Entity
@Table(name = "notification_log")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class NotificationLog extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "alert_id")
	private Integer alertId;

	@Column(name = "channel", length = 50)
	private String channel;

	@Column(name = "status", length = 30)
	private String status;

	@Column(name = "error_message", columnDefinition = "TEXT")
	private String errorMessage;

	@Column(name = "sent_at")
	private LocalDateTime sentAt;

	@Column(name = "retry_count")
	private Integer retryCount = 0;

	@Column(name = "max_retries")
	private Integer maxRetries = 3;
}