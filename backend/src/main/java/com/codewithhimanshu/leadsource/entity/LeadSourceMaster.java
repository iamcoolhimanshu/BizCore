package com.codewithhimanshu.leadsource.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "lead_source_master")
@JsonIgnoreProperties(ignoreUnknown = true)
public class LeadSourceMaster {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	// Main source category, e.g. Website, Referral, Social Media, Event, Call
	@Column(name = "lead_source", nullable = false, length = 100)
	private String leadSource;

	// Specific source detail, e.g. Facebook Ad, Google Organic, Trade Show Delhi
	@Column(name = "lead_source_detail", length = 200)
	private String leadSourceDetail;

	// Higher level reporting channel: Paid, Organic, Offline, Partner
	@Column(name = "lead_channel", length = 50)
	private String leadChannel;

	// Campaign level reporting, e.g. "Summer Offer 2026"
	@Column(name = "campaign_name", length = 200)
	private String campaignName;

	// Platform / vendor tracking, e.g. Meta, Google, Justdial
	@Column(name = "source_vendor", length = 200)
	private String sourceVendor;

	// Digital attribution (UTM) fields
	@Column(name = "utm_source", length = 200)
	private String utmSource;

	@Column(name = "utm_medium", length = 100)
	private String utmMedium;

	@Column(name = "utm_campaign", length = 200)
	private String utmCampaign;

	@Column(name = "utm_term", length = 200)
	private String utmTerm;

	@Column(name = "utm_content", length = 200)
	private String utmContent;

	// First page visited
	@Column(name = "landing_page", length = 500)
	private String landingPage;

	// Date when the source was captured / set up
	@Column(name = "source_date")
	private LocalDate sourceDate;

	// Optional ROI tracking
	@Column(name = "source_cost", precision = 15, scale = 2)
	private BigDecimal sourceCost;

	// Active / Inactive - used to manage the lead source list
	@Column(name = "source_status", length = 20)
	private String sourceStatus = "Active";

	// Optional free text notes
	@Column(name = "remarks", columnDefinition = "TEXT")
	private String remarks;

	@Column(name = "org_id")
	private Long orgId;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;

	@UpdateTimestamp
	@Column(name = "updated_at")
	private LocalDateTime updatedAt;
}