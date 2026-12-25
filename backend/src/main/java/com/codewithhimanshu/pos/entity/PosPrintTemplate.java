package com.codewithhimanshu.pos.entity;

import com.codewithhimanshu.demo.Entity.Extension;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import lombok.EqualsAndHashCode;

import javax.persistence.*;

@Entity
@Table(name = "pos_print_template")
@Data
@EqualsAndHashCode(callSuper = false)
@JsonIgnoreProperties(ignoreUnknown = true)
public class PosPrintTemplate extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "template_name", nullable = false, length = 150)
	private String templateName;

	@Column(name = "template_type", nullable = false, length = 30)
	private String templateType; // INVOICE or LABEL

	@Column(name = "description", length = 500)
	private String description;

	@Column(name = "paper_size", length = 50)
	private String paperSize = "80mm"; // 80mm, 58mm, A4, 50x25mm, 40x30mm, 60x40mm, Custom

	@Column(name = "paper_width")
	private Double paperWidth; // in mm

	@Column(name = "paper_height")
	private Double paperHeight; // in mm (null or 0 for continuous roll)

	@Column(name = "orientation", length = 20)
	private String orientation = "PORTRAIT";

	@Column(name = "is_default")
	private Boolean isDefault = false;

	@Column(name = "is_active")
	private Boolean isActive = true;

	@Column(name = "is_system")
	private Boolean isSystem = false;

	@Column(name = "store_id")
	private Long storeId;

	@Column(name = "store_name", length = 150)
	private String storeName;

	@Column(name = "company_id")
	private Long companyId;

	@Lob
	@Column(name = "template_config", columnDefinition = "TEXT")
	private String templateConfig; // JSON string with all layout configurations

	// ─── Uploaded ERP / Print File Properties ───
	@Column(name = "file_url", columnDefinition = "TEXT")
	private String fileUrl;

	@Column(name = "file_name", length = 255)
	private String fileName;

	@Column(name = "file_format", length = 50)
	private String fileFormat; // HTML, PDF, XLSX, CSV, JSON, DOCX

	@Column(name = "target_module", length = 100)
	private String targetModule; // e.g. Enterprise Sales, POS Billing & Retail

	@Column(name = "compatible_entity", length = 100)
	private String compatibleEntity; // e.g. Invoices & Receipts, Leads, Product Shelf Labels

	@Column(name = "version", length = 20)
	private String version = "1.0";

	@Column(name = "file_size", length = 50)
	private String fileSize;
}
