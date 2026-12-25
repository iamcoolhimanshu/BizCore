package com.codewithhimanshu.leadscraping.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import javax.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "lead_enrichment")
@JsonIgnoreProperties(ignoreUnknown = true)
public class LeadEnrichment {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "lead_id", nullable = false)
	private Long leadId;

	@Column(name = "email_verified")
	private Boolean emailVerified;

	@Column(name = "linkedin_verified")
	private Boolean linkedinVerified;

	@Column(name = "company_size", length = 50)
	private String companySize;

	@Column(name = "employee_count")
	private Integer employeeCount;

	@Column(name = "annual_revenue")
	private BigDecimal annualRevenue;

	@Column(name = "technologies_used", columnDefinition = "TEXT")
	private String technologiesUsed;

	@Column(name = "provider", length = 30)
	private String provider;

	@Column(name = "enrichment_status", length = 30)
	private String enrichmentStatus;

	@Column(name = "error_message", length = 500)
	private String errorMessage;

	@Column(name = "org_id")
	private Long orgId;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;
}