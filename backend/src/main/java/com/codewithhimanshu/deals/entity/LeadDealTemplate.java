package com.codewithhimanshu.deals.entity;

import com.codewithhimanshu.demo.Entity.Extension;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import lombok.EqualsAndHashCode;

import javax.persistence.*;

@Entity
@Table(name = "lead_deal_template")
@Data
@EqualsAndHashCode(callSuper = false)
@JsonIgnoreProperties(ignoreUnknown = true)
public class LeadDealTemplate extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "template_name", nullable = false, length = 150)
	private String templateName;

	@Column(name = "template_type", nullable = false, length = 40)
	private String templateType; // LEAD, DEAL, QUOTATION, PROPOSAL, AGREEMENT

	@Column(name = "description", length = 500)
	private String description;

	@Column(name = "paper_size", length = 50)
	private String paperSize = "A4"; // A4, A5, Letter, 80mm, Custom

	@Column(name = "paper_width")
	private Double paperWidth = 210.0; // in mm

	@Column(name = "paper_height")
	private Double paperHeight = 297.0; // in mm

	@Column(name = "orientation", length = 20)
	private String orientation = "PORTRAIT";

	@Column(name = "is_default")
	private Boolean isDefault = false;

	@Column(name = "is_active")
	private Boolean isActive = true;

	@Column(name = "is_system")
	private Boolean isSystem = false;

	@Column(name = "header_title", length = 200)
	private String headerTitle;

	@Column(name = "subtitle", length = 300)
	private String subtitle;

	@Column(name = "tagline", length = 200)
	private String tagline;

	@Column(name = "currency_symbol", length = 20)
	private String currencySymbol = "₹";

	@Column(name = "font_size")
	private Integer fontSize = 12;

	@Column(name = "primary_color", length = 30)
	private String primaryColor = "#1D4ED8";

	@Lob
	@Column(name = "terms_conditions", columnDefinition = "TEXT")
	private String termsConditions;

	@Lob
	@Column(name = "footer_notes", columnDefinition = "TEXT")
	private String footerNotes;

	@Lob
	@Column(name = "template_content", columnDefinition = "TEXT")
	private String templateContent; // HTML or Markdown blueprint with dynamic keys

	@Lob
	@Column(name = "template_config", columnDefinition = "TEXT")
	private String templateConfig; // JSON string with full layout, sections, toggles and dynamic key mappings

	// ─── Uploaded Blueprint Properties ───
	@Column(name = "file_url", columnDefinition = "TEXT")
	private String fileUrl;

	@Column(name = "file_name", length = 255)
	private String fileName;

	@Column(name = "file_format", length = 50)
	private String fileFormat; // HTML, PDF, DOCX, XLSX

	@Column(name = "target_module", length = 100)
	private String targetModule = "Enterprise Sales";

	@Column(name = "compatible_entity", length = 100)
	private String compatibleEntity = "Leads & Deals";

	@Column(name = "version", length = 20)
	private String version = "1.0";

	@Column(name = "file_size", length = 50)
	private String fileSize;
}
