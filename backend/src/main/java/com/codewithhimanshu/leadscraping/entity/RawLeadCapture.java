package com.codewithhimanshu.leadscraping.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "raw_lead_capture", indexes = {
		@Index(name = "idx_rlc_city", columnList = "extracted_city"),
		@Index(name = "idx_rlc_industry", columnList = "extracted_industry"),
		@Index(name = "idx_rlc_lead_source", columnList = "lead_source_code"),
		@Index(name = "idx_rlc_created_at", columnList = "created_at"),
		@Index(name = "idx_rlc_dedupe_hash", columnList = "dedupe_hash"),
		@Index(name = "idx_rlc_org_status", columnList = "org_id, processing_status")
})
@JsonIgnoreProperties(ignoreUnknown = true)
public class RawLeadCapture {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "captured_by_method", length = 30)
	private String capturedByMethod;

	@Column(name = "lead_source_code", length = 100)
	private String leadSourceCode;

	@Column(name = "source_name", length = 200)
	private String sourceName;

	@Column(name = "source_url", length = 1000)
	private String sourceUrl;

	@Column(name = "source_page_title", length = 500)
	private String sourcePageTitle;

	@Column(name = "scraper_job_id")
	private Long scraperJobId;

	@Column(name = "import_batch_id", length = 100)
	private String importBatchId;

	@Column(name = "external_source_record_id", length = 200)
	private String externalSourceRecordId;

	@Column(name = "campaign_id", length = 100)
	private String campaignId;

	@Column(name = "raw_payload", columnDefinition = "TEXT")
	private String rawPayload;

	@Column(name = "extracted_first_name", length = 150)
	private String extractedFirstName;

	@Column(name = "extracted_last_name", length = 150)
	private String extractedLastName;

	@Column(name = "extracted_name", length = 255)
	private String extractedName;

	@Column(name = "extracted_job_title", length = 150)
	private String extractedJobTitle;

	@Column(name = "extracted_email", length = 255)
	private String extractedEmail;

	@Column(name = "extracted_phone", length = 50)
	private String extractedPhone;

	@Column(name = "extracted_company", length = 255)
	private String extractedCompany;

	@Column(name = "extracted_website", length = 500)
	private String extractedWebsite;

	@Column(name = "extracted_industry", length = 150)
	private String extractedIndustry;

	@Column(name = "extracted_city", length = 150)
	private String extractedCity;

	@Column(name = "extracted_state", length = 150)
	private String extractedState;

	@Column(name = "extracted_country", length = 150)
	private String extractedCountry;

	@Column(name = "extracted_address", columnDefinition = "TEXT")
	private String extractedAddress;

	@Column(name = "captcha_provider", length = 30)
	private String captchaProvider;

	@Column(name = "captcha_token", length = 2000)
	private String captchaToken;

	@Column(name = "captcha_verified")
	private Boolean captchaVerified = false;

	@Column(name = "captcha_verified_at")
	private LocalDateTime captchaVerifiedAt;

	@Column(name = "captcha_score")
	private Double captchaScore;

	@Column(name = "captcha_action", length = 100)
	private String captchaAction;

	@Column(name = "captcha_error_code", length = 100)
	private String captchaErrorCode;

	@Column(name = "bot_risk_level", length = 20)
	private String botRiskLevel;

	@Column(name = "fraud_flag")
	private Boolean fraudFlag = false;

	@Column(name = "ip_address", length = 64)
	private String ipAddress;

	@Column(name = "user_agent", length = 500)
	private String userAgent;

	@Column(name = "submission_fingerprint", length = 255)
	private String submissionFingerprint;

	@Column(name = "honeypot_triggered")
	private Boolean honeypotTriggered = false;

	@Column(name = "consent_email")
	private Boolean consentEmail = false;

	@Column(name = "consent_phone")
	private Boolean consentPhone = false;

	@Column(name = "consent_sms")
	private Boolean consentSms = false;

	@Column(name = "processing_status", length = 30)
	private String processingStatus = "CAPTURED";

	@Column(name = "validation_status", length = 30)
	private String validationStatus;

	@Column(name = "validation_errors", columnDefinition = "TEXT")
	private String validationErrors;

	@Column(name = "dedupe_hash", length = 128)
	private String dedupeHash;

	@Column(name = "is_duplicate")
	private Boolean isDuplicate = false;

	@Column(name = "duplicate_of_lead_id")
	private Integer duplicateOfLeadId;

	@Column(name = "data_quality_score")
	private Integer dataQualityScore;

	@Column(name = "lead_score")
	private Integer leadScore;

	@Column(name = "lead_quality", length = 20)
	private String leadQuality;

	@Column(name = "converted_lead_id")
	private Integer convertedLeadId;

	@Column(name = "converted_at")
	private LocalDateTime convertedAt;

	@Column(name = "rejection_reason", length = 500)
	private String rejectionReason;

	@Column(name = "org_id")
	private Long orgId;

	// Link to the deduplicated/validated master record this capture was promoted into (see LeadMaster)
	@Column(name = "lead_master_id")
	private Long leadMasterId;

	// --- Google Maps additional fields (HLD section 4) ---
	@Column(name = "google_place_id", length = 150)
	private String googlePlaceId;

	@Column(name = "google_rating")
	private Double googleRating;

	@Column(name = "review_count")
	private Integer reviewCount;

	@Column(name = "business_category", length = 200)
	private String businessCategory;

	@Column(name = "opening_hours", length = 1000)
	private String openingHours;

	@Column(name = "map_url", length = 1000)
	private String mapUrl;

	@Column(name = "latitude")
	private Double latitude;

	@Column(name = "longitude")
	private Double longitude;

	// --- LinkedIn additional fields (HLD section 5) ---
	@Column(name = "linkedin_profile_url", length = 500)
	private String linkedinProfileUrl;

	@Column(name = "company_linkedin_url", length = 500)
	private String companyLinkedinUrl;

	@Column(name = "experience_level", length = 100)
	private String experienceLevel;

	@Column(name = "current_company", length = 255)
	private String currentCompany;

	@Column(name = "follower_count")
	private Integer followerCount;

	@Column(name = "mutual_connections")
	private Integer mutualConnections;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;

	@Column(name = "processed_at")
	private LocalDateTime processedAt;
}
