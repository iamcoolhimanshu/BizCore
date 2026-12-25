package com.codewithhimanshu.databank.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

/**
 * A single company/record that belongs to a {@link DataBankMaster}. Created in bulk (name +
 * city only, from the "create databank" search step) and later individually enriched with
 * full details via the SCRAPE action on the Details page. Nothing here ever auto-creates a
 * CRM Lead - conversion is always a separate, manual, per-record action.
 */
@Data
@Entity
@Table(name = "databank_document", indexes = {
		@Index(name = "idx_dbd_databank", columnList = "databank_id"),
		@Index(name = "idx_dbd_scraped", columnList = "scraped"),
		@Index(name = "idx_dbd_company", columnList = "company_name")
})
@JsonIgnoreProperties(ignoreUnknown = true)
public class DataBankDocument {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "databank_id", nullable = false)
	private Long databankId;

	@Column(name = "company_name", length = 255)
	private String companyName;

	// Basic fields shown in the dynamic table before full detail scraping.
	@Column(name = "city", length = 150)
	private String city;

	@Column(name = "email", length = 255)
	private String email;

	@Column(name = "website", length = 500)
	private String website;

	@Column(name = "phone", length = 50)
	private String phone;

	@Column(name = "contact_name", length = 255)
	private String contactName;

	@Column(name = "address", length = 1000)
	private String address;

	// URL/handle used to fetch full details for this specific company on SCRAPE
	// (Google place_id, directory detail URL, or LinkedIn profile URL).
	@Column(name = "detail_url", length = 1000)
	private String detailUrl;

	@Column(name = "scraped")
	private Boolean scraped = false;

	@Column(name = "document_name", length = 255)
	private String documentName;

	// Full scraped payload for this company, stored as JSON text (also mirrored to the
	// per-DataBank JSON file on disk by JsonStorageService).
	@Column(name = "json_data", columnDefinition = "TEXT")
	private String jsonData;

	// Set once this record has been manually converted into a CRM Lead.
	@Column(name = "converted_lead_id")
	private Integer convertedLeadId;

	@Column(name = "converted_at")
	private LocalDateTime convertedAt;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;

	@UpdateTimestamp
	@Column(name = "updated_at")
	private LocalDateTime updatedAt;
}
