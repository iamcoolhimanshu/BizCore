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
@Table(name = "lead_collaboration_shared_info")
public class LeadCollaborationSharedInfo {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "account_id")
	private Long accountId;

	@Column(name = "workspace_id", nullable = false)
	private Long workspaceId;

	@Column(name = "field_key", length = 100, nullable = false)
	private String fieldKey;

	@Column(name = "field_label", length = 150)
	private String fieldLabel;

	@Column(name = "field_value", columnDefinition = "TEXT")
	private String fieldValue;

	@Column(name = "visibility", length = 50) // "Internal Only", "Customer Visible", "Customer Visible After Approval", "Visible to Selected Customer Users"
	private String visibility = "Internal Only";

	@Column(name = "created_by")
	private Long createdBy;

	@Column(name = "updated_by")
	private Long updatedBy;

	@Column(name = "created_at")
	private LocalDateTime createdAt = LocalDateTime.now();

	@Column(name = "updated_at")
	private LocalDateTime updatedAt = LocalDateTime.now();
}
