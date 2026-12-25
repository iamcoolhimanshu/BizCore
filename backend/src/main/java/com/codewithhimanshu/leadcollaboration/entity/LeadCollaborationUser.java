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
@Table(name = "lead_collaboration_users")
public class LeadCollaborationUser {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "account_id")
	private Long accountId;

	@Column(name = "workspace_id", nullable = false)
	private Long workspaceId;

	@Column(name = "email", length = 255, nullable = false)
	private String email;

	@Column(name = "mobile", length = 50)
	private String mobile;

	@Column(name = "full_name", length = 255)
	private String fullName;

	@Column(name = "designation", length = 150)
	private String designation;

	@Column(name = "department", length = 150)
	private String department;

	@Column(name = "role_in_opportunity", length = 100) // "Customer SPOC", "Decision Maker", "Technical Evaluator", "Commercial Lead", "Stakeholder"
	private String roleInOpportunity = "Stakeholder";

	@Column(name = "user_type", length = 50) // "Known Contact", "New Customer Stakeholder"
	private String userType = "Known Contact";

	@Column(name = "auth_otp", length = 20)
	private String authOtp;

	@Column(name = "otp_expiry")
	private LocalDateTime otpExpiry;

	@Column(name = "is_verified")
	private Boolean isVerified = false;

	@Column(name = "last_login_time")
	private LocalDateTime lastLoginTime;

	@Column(name = "login_count")
	private Integer loginCount = 0;

	@Column(name = "created_by")
	private Long createdBy;

	@Column(name = "updated_by")
	private Long updatedBy;

	@Column(name = "created_at")
	private LocalDateTime createdAt = LocalDateTime.now();

	@Column(name = "updated_at")
	private LocalDateTime updatedAt = LocalDateTime.now();
}
