package com.codewithhimanshu.alerts.entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;
import com.codewithhimanshu.demo.Entity.Extension;

@Entity
@Table(name = "alert")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Alert extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "user_id")
	private Integer userId;

	@Column(name = "contact_id")
	private Integer contactId;

	@Column(name = "lead_id")
	private Integer leadId;

	@Column(name = "campaign_id")
	private Integer campaignId;

	@Column(name = "task_id")
	private Integer taskId;

	@Column(name = "crm_opportunity_id")
	private Integer crmOpportunityId;

	@Column(name = "type", length = 100)
	private String type;

	@Column(name = "severity", length = 20)
	private String severity = "LOW";

	@Column(name = "priority", length = 20)
	private String priority;

	@Column(name = "source_module", length = 100)
	private String sourceModule;

	@Column(name = "message", columnDefinition = "TEXT")
	private String message;

	@Column(name = "action_url", length = 500)
	private String actionUrl;

	@Column(name = "status", length = 30)
	private String status = "UNREAD";

	@Column(name = "acknowledged_at")
	private LocalDateTime acknowledgedAt;

	@Column(name = "escalated")
	private Boolean escalated = false;

	@Column(name = "escalated_at")
	private LocalDateTime escalatedAt;

	@Column(name = "escalated_to_user_id")
	private Integer escalatedToUserId;

	@Column(name = "escalation_level")
	private Integer escalationLevel = 0;

	@Column(name = "cooldown_until")
	private LocalDateTime cooldownUntil;
}