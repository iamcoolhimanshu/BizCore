package com.codewithhimanshu.ApiGateway.entity;

import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "rn_api_gateway")
public class ApiGateway_t {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "gateway_name", nullable = false, length = 200)
	private String gatewayName;

	@Column(name = "base_url", nullable = false, length = 500)
	private String baseUrl;

	@Column(name = "target_url", nullable = false, length = 500)
	private String targetUrl;

	@Column(name = "method", length = 10)
	private String method = "GET";

	@Column(name = "auth_type", length = 50)
	private String authType = "None";

	@Column(name = "api_key", length = 500)
	private String apiKey;

	@Column(name = "timeout_ms")
	private Integer timeoutMs = 5000;

	@Column(name = "rate_limit")
	private Integer rateLimit = 100;

	@Column(name = "is_active")
	private Boolean isActive = true;

	@Column(name = "description", length = 1000)
	private String description;

	// Who columns
	@Column(name = "account_id")
	private Long accountId;

	@Column(name = "created_by", length = 100)
	private String createdBy;

	@Column(name = "updated_by", length = 100)
	private String updatedBy;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;

	@UpdateTimestamp
	@Column(name = "updated_at")
	private LocalDateTime updatedAt;
}
