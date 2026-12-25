package com.codewithhimanshu.leadscraping.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "email_campaign")
@JsonIgnoreProperties(ignoreUnknown = true)
public class EmailCampaign {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long campaignId;

	@Column(name = "campaign_name", nullable = false, length = 300)
	private String campaignName;

	@Column(name = "subject", length = 500)
	private String subject;

	@Column(name = "template", columnDefinition = "TEXT")
	private String template;

	// DRAFT, SCHEDULED, SENDING, SENT, PAUSED, FAILED
	@Column(name = "status", length = 30)
	private String status = "DRAFT";

	@Column(name = "total_recipients")
	private Integer totalRecipients = 0;

	@Column(name = "sent_count")
	private Integer sentCount = 0;

	@Column(name = "open_count")
	private Integer openCount = 0;

	@Column(name = "click_count")
	private Integer clickCount = 0;

	@Column(name = "scheduled_at")
	private LocalDateTime scheduledAt;

	@Column(name = "sent_at")
	private LocalDateTime sentAt;

	@Column(name = "created_by", length = 200)
	private String createdBy;

	@Column(name = "org_id")
	private Long orgId;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;
}
