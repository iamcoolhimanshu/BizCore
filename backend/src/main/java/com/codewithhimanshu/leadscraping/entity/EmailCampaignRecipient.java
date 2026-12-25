package com.codewithhimanshu.leadscraping.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "email_campaign_recipient")
@JsonIgnoreProperties(ignoreUnknown = true)
public class EmailCampaignRecipient {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long recipientId;

	@Column(name = "campaign_id", nullable = false)
	private Long campaignId;

	@Column(name = "lead_id")
	private Integer leadId;

	@Column(name = "email", length = 255)
	private String email;

	// PENDING, SENT, OPENED, CLICKED, FAILED, BOUNCED
	@Column(name = "status", length = 30)
	private String status = "PENDING";

	@Column(name = "tracking_token", length = 100, unique = true)
	private String trackingToken;

	@Column(name = "sent_at")
	private LocalDateTime sentAt;

	@Column(name = "opened_at")
	private LocalDateTime openedAt;

	@Column(name = "clicked_at")
	private LocalDateTime clickedAt;

	@Column(name = "error_message", length = 500)
	private String errorMessage;

	@Column(name = "org_id")
	private Long orgId;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;
}
