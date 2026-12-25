package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "product_master")
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class ProductMaster extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	// ─── B2B Config chain ─────────────────────────────────────────────────────
	@Column(name = "business_segment_id")
	private Integer businessSegmentId;

	@Column(name = "industry_vertical_id")
	private Integer industryVerticalId;

	// ─── Category chain ───────────────────────────────────────────────────────
	/** Level-1 category (Parent e.g. Fashion) */
	@Column(name = "category_id")
	private Integer categoryId;

	/** Level-2 category (Child e.g. Footwear) */
	@Column(name = "sub_category_id")
	private Integer subCategoryId;

	/** Level-3 category (Sub-child e.g. Sports Shoes) */
	@Column(name = "sub_sub_category_id")
	private Integer subSubCategoryId;

	@Column(name = "brand_id")
	private Integer brandId;

	@Column(name = "family_id")
	private Integer familyId;

	@Column(name = "parent_product_id")
	private Integer parentProductId;

	// ─── Core product fields ──────────────────────────────────────────────────
	@Column(name = "product_code", unique = true)
	private String productCode;

	@Column(name = "sku", unique = true)
	private String sku;

	@Column(name = "product_name")
	private String productName;

	/** Stock Item / Non-Stock Item / Service / Bundle / Kit / Subscription / Digital Product */
	@Column(name = "product_type")
	private String productType;

	/** Raw Material / Component / Consumable / Semi-Finished / WIP / Finished Good / Asset */
	@Column(name = "item_classification", length = 50)
	private String itemClassification;

	@Column(columnDefinition = "TEXT")
	private String description;

	@Column(name = "short_description", columnDefinition = "TEXT")
	private String shortDescription;

	@Column(name = "features", columnDefinition = "TEXT")
	private String features;

	/** Comma-separated hashtag strings e.g. "#Nike #Running" */
	@Column(name = "product_tags", columnDefinition = "TEXT")
	private String productTags;

	@Column(name = "unit_of_measure")
	private String unitOfMeasure;

	@Column(name = "is_active")
	private Boolean isActive;

	@Column(name = "launch_date")
	private LocalDate launchDate;

	@Column(name = "product_image", columnDefinition = "TEXT")
	private String productImage;

	@Column(name = "hsn_code")
	private String hsnCode;

	@Column(name = "gst_rate", precision = 5, scale = 2)
	private BigDecimal gstRate;

	@Column(name = "country_of_origin")
	private String countryOfOrigin;

	private String status;
}