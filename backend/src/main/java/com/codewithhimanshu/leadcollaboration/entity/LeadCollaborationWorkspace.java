package com.codewithhimanshu.leadcollaboration.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "lead_collaboration_workspaces")
public class LeadCollaborationWorkspace {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "account_id")
	private Long accountId;

	@Column(name = "lead_id")
	private Long leadId;

	@Column(name = "opportunity_id")
	private Long opportunityId;

	@Column(name = "workspace_token", length = 100, unique = true, nullable = false)
	private String workspaceToken;

	@Column(name = "lead_title", length = 255)
	private String leadTitle;

	@Column(name = "customer_name", length = 255)
	private String customerName;

	@Column(name = "company_name", length = 255)
	private String companyName;

	@Column(name = "status", length = 50) // "Active", "Closed-Won", "Closed-Lost", "Archived"
	private String status = "Active";

	@Column(name = "engagement_score")
	private Integer engagementScore = 0;

	@Column(name = "engagement_level", length = 50) // "Low", "Medium", "High", "Very High"
	private String engagementLevel = "Low";

	@Column(name = "account_manager_name", length = 255)
	private String accountManagerName;

	@Column(name = "account_manager_email", length = 255)
	private String accountManagerEmail;

	@Column(name = "account_manager_phone", length = 100)
	private String accountManagerPhone;

	@Column(name = "account_manager_role", length = 100)
	private String accountManagerRole = "Senior Account Executive";

	@Column(name = "company_portfolio_summary", columnDefinition = "TEXT")
	private String companyPortfolioSummary;

	@Column(name = "support_email", length = 255)
	private String supportEmail;

	@Column(name = "support_phone", length = 100)
	private String supportPhone;

	@Column(name = "created_by")
	private Long createdBy;

	@Column(name = "updated_by")
	private Long updatedBy;

	@Column(name = "created_at")
	private LocalDateTime createdAt = LocalDateTime.now();

	@Column(name = "updated_at")
	private LocalDateTime updatedAt = LocalDateTime.now();
}
