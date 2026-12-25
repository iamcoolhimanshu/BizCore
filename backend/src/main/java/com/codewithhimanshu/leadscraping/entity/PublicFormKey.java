package com.codewithhimanshu.leadscraping.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "public_form_key", uniqueConstraints = @UniqueConstraint(columnNames = "form_key"))
@JsonIgnoreProperties(ignoreUnknown = true)
public class PublicFormKey {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	// Random, unguessable, public-safe identifier - never the org_id itself
	@Column(name = "form_key", nullable = false, length = 64)
	private String formKey;

	@Column(name = "org_id", nullable = false)
	private Long orgId;

	@Column(name = "label", length = 200)
	private String label; // e.g. "Website - Request Demo", "Landing Page - Webinar"

	@Column(name = "allowed_origins", length = 1000)
	private String allowedOrigins;

	@Column(name = "lead_source_code", length = 100)
	private String leadSourceCode;

	@Column(name = "active", nullable = false)
	private Boolean active = true;

	@Column(name = "created_by", length = 200)
	private String createdBy;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;
}