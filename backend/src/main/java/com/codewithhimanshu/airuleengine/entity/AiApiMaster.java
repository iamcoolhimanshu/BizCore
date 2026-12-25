package com.codewithhimanshu.airuleengine.entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "ai_api_master")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AiApiMaster {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "api_name", nullable = false, length = 200)
	private String apiName;
	@Column(columnDefinition = "TEXT")
	private String description;
	@Column(name = "base_url", length = 500)
	private String baseUrl;
	@Column(name = "endpoint_path", length = 500)
	private String endpointPath;
	@Column(name = "http_method", length = 10)
	private String httpMethod = "POST";
	@Column(name = "auth_type", length = 30)
	private String authType;
	@Column(name = "token_value", columnDefinition = "TEXT")
	private String tokenValue;
	@Column(name = "header_template", columnDefinition = "TEXT")
	private String headerTemplate;
	@Column(name = "request_template", columnDefinition = "TEXT")
	private String requestTemplate;
	@Column(name = "match_keywords", columnDefinition = "TEXT")
	private String matchKeywords;
	@Column(name = "response_handling_type", length = 20)
	private String responseHandlingType = "log";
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
