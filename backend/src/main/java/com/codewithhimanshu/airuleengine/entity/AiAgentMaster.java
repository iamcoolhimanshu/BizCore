package com.codewithhimanshu.airuleengine.entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "ai_agent_master")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AiAgentMaster {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "agent_code", unique = true, nullable = false, length = 100)
	private String agentCode;
	@Column(name = "agent_name", nullable = false, length = 200)
	private String agentName;
	@Column(columnDefinition = "TEXT")
	private String description;
	@Column(name = "supported_entities", length = 255)
	private String supportedEntities;
	@Column(name = "system_prompt", columnDefinition = "TEXT")
	private String systemPrompt;
	@Column(name = "handover_prompt", columnDefinition = "TEXT")
	private String handoverPrompt;
	@Column(name = "output_type", length = 20)
	private String outputType = "TEXT";
	@Column(name = "reference_doc_paths", columnDefinition = "TEXT")
	private String referenceDocPaths;
	@Column(name = "allowed_fs_paths", columnDefinition = "TEXT")
	private String allowedFsPaths;
	@Column(name = "allow_file_read", length = 1)
	private String allowFileRead = "N";
	@Column(name = "allow_file_write", length = 1)
	private String allowFileWrite = "N";
	@Column(name = "allow_file_edit", length = 1)
	private String allowFileEdit = "N";
	@Column(name = "allow_api_call", length = 1)
	private String allowApiCall = "N";
	@Column(name = "allow_memory_read", length = 1)
	private String allowMemoryRead = "Y";
	@Column(name = "allow_memory_write", length = 1)
	private String allowMemoryWrite = "Y";
	@Column(name = "allow_internet_research", length = 1)
	private String allowInternetResearch = "N";
	@Column(name = "is_active", length = 1)
	private String isActive = "Y";
	@Column(name = "created_at")
	private LocalDateTime createdAt;
	@Column(name = "updated_at")
	private LocalDateTime updatedAt;

	@Column(name = "account_id")
	private Long accountId;

	@PrePersist
	public void prePersist() {
		createdAt = updatedAt = LocalDateTime.now();
	}

	@PreUpdate
	public void preUpdate() {
		updatedAt = LocalDateTime.now();
	}
}