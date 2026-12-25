package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class Product extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	private String product_owner;
	@Column(name = "supplier_id")
	private Long supplierId;
	private String product_code;

	@Column(columnDefinition = "TEXT")
	private String description;

	@Column(length = 500)
	private String product_name;

	@Column(name = "product_category")
	private String category;

	@Column(name = "unit_price")
	private String price;

	private boolean product_active;
	private String status;

	private String mrp;
	private String barcode;

	@Column(columnDefinition = "TEXT")
	private String variants;

	@Column(columnDefinition = "TEXT")
	private String category_hierarchy;

	private String hsn_code;
	private String tax_rate;

	@Column(columnDefinition = "TEXT")
	private String return_policy;
	private String loyalty_points_earn;

	@Column(name = "product_image", columnDefinition = "TEXT")
	private String product_image;

	@Column(name = "business_segment_id")
	private Integer businessSegmentId;

	@Column(name = "industry_vertical_id")
	private Integer industryVerticalId;

	@Column(name = "category_id")
	private Integer categoryId;

	@Column(name = "sub_category_id")
	private Integer subCategoryId;

	@Column(name = "sub_sub_category_id")
	private Integer subSubCategoryId;

	@Column(name = "brand_id")
	private Integer brandId;

	@Column(name = "family_id")
	private Integer familyId;

	@Column(name = "parent_product_id")
	private Integer parentProductId;

	@Column(name = "sku", unique = true)
	private String sku;

	@Column(name = "product_name_v2", length = 500)
	private String productName;

	@Column(name = "product_code_v2", unique = true)
	private String productCode;

	@Column(name = "product_type")
	private String productType;

	@Column(name = "item_classification", length = 50)
	private String itemClassification;

	@Column(name = "short_description", columnDefinition = "TEXT")
	private String shortDescription;

	@Column(name = "features", columnDefinition = "TEXT")
	private String features;

	@Column(name = "product_tags", columnDefinition = "TEXT")
	private String productTags;

	@Column(name = "unit_of_measure")
	private String unitOfMeasure;

	@Column(name = "is_active")
	private Boolean isActive;

	@Column(name = "launch_date")
	private LocalDate launchDate;

	@Column(name = "product_image_v2", columnDefinition = "TEXT")
	private String productImage;

	@Column(name = "hsn_code_v2")
	private String hsnCode;

	@Column(name = "gst_rate", precision = 5, scale = 2)
	private BigDecimal gstRate;

	@Column(name = "country_of_origin")
	private String countryOfOrigin;

	@Column(name = "web_enabled")
	private Boolean webEnabled;

	@Column(name = "is_focus_product")
	private Boolean isFocusProduct = false;

	@Column(name = "is_new_launch")
	private Boolean isNewLaunch = false;

	@Column(name = "is_seasonal")
	private Boolean isSeasonal = false;

	@Column(name = "discontinue_date")
	private LocalDate discontinueDate;

	@Column(name = "sku_code", length = 100)
	private String skuCode;

	@Column(name = "sub_category", length = 100)
	private String subCategory;

	@Column(name = "brand", length = 100)
	private String brand;

	@Column(name = "item_type", length = 30)
	private String itemType;

	@Column(name = "im_uom", length = 50)
	private String imUom;

	@Column(name = "im_tax_rate")
	private Double imTaxRate;

	@Column(name = "purchase_price")
	private Double purchasePrice;

	@Column(name = "selling_price")
	private Double sellingPrice;

	@Column(name = "min_order_qty")
	private Double minOrderQty;

	@Column(name = "lead_time_days")
	private Integer leadTimeDays;

	@Column(name = "shelf_life")
	private Integer shelfLife;

	@Column(name = "batch_tracking")
	private Boolean batchTracking = false;

	@Column(name = "serial_tracking")
	private Boolean serialTracking = false;

	@Column(name = "expiry_tracking")
	private Boolean expiryTracking = false;

	@Column(name = "label_printing_required")
	private Boolean labelPrintingRequired = false;

	@Column(name = "aging_days_dead_stock")
	private Integer agingDaysDeadStock;

	@Column(name = "pos_enabled")
	private Boolean posEnabled = false;

	@Column(name = "auto_gen_serial_format", length = 100)
	private String autoGenSerialFormat;

	@Column(name = "sellable")
	private Boolean sellable = false;

	@Column(name = "webshop_enabled")
	private Boolean webshopEnabled = false;

	@Column(name = "locator_enabled")
	private Boolean locatorEnabled = false;

	@Column(name = "default_subinventory_id")
	private Long defaultSubinventoryId;

	@Column(name = "default_locator_id")
	private Long defaultLocatorId;

	@Column(name = "item_weight")
	private Double itemWeight;

	@Column(name = "item_dimensions", length = 100)
	private String itemDimensions;

	@Column(name = "im_status", length = 20)
	private String imStatus = "ACTIVE";

	@com.fasterxml.jackson.annotation.JsonProperty("isServiceProduct")
	@com.fasterxml.jackson.annotation.JsonAlias({ "isServiceProduct", "serviceProduct", "is_service_product" })
	@Column(name = "is_service_product")
	private Boolean isServiceProduct = false;

	@Column(name = "available_quantity")
	private Double availableQuantity = 0.0;

	@Column(name = "paywall")
	private Boolean paywall = false;

	@Column(name = "component_code", length = 100)
	private String componentCode;

	@Column(name = "shippable")
	private Boolean shippable = false;

	@Column(name = "service_workflow_pipeline", length = 150)
	private String serviceWorkflowPipeline;

	@Column(name = "service_attached_customers", columnDefinition = "TEXT")
	private String serviceAttachedCustomers;

	@Column(name = "service_terms", columnDefinition = "TEXT")
	private String serviceTerms;

	@Column(name = "service_video_url", columnDefinition = "TEXT")
	private String serviceVideoUrl;

	@Column(name = "service_documents_json", columnDefinition = "TEXT")
	private String serviceDocumentsJson;

	// ─── ENTERPRISE DYNAMIC TAX ENGINE INTEGRATION ───
	@com.fasterxml.jackson.annotation.JsonProperty("isTaxApplicable")
	@com.fasterxml.jackson.annotation.JsonAlias({ "isTaxApplicable", "taxApplicable", "is_tax_applicable" })
	@Column(name = "is_tax_applicable")
	private Boolean isTaxApplicable = true;

	@Column(name = "tax_category", length = 50)
	private String taxCategory = "STANDARD_RATED";

	@Column(name = "tax_code", length = 50)
	private String taxCode = "GST-18";

	/** TAXABLE, EXEMPT, ZERO_RATED, NON_TAXABLE, REVERSE_CHARGE */
	@Column(name = "tax_treatment", length = 50)
	private String taxTreatment = "TAXABLE";

	@com.fasterxml.jackson.annotation.JsonProperty("isTaxInclusive")
	@com.fasterxml.jackson.annotation.JsonAlias({ "isTaxInclusive", "taxInclusive", "is_tax_inclusive" })
	@Column(name = "is_tax_inclusive")
	private Boolean isTaxInclusive = false;

	@Column(name = "tax_effective_from")
	private LocalDate taxEffectiveFrom;

	@Column(name = "tax_effective_to")
	private LocalDate taxEffectiveTo;

	@Column(name = "tax_override_allowed")
	private Boolean taxOverrideAllowed = false;

	@Column(name = "tax_override_rate", precision = 5, scale = 2)
	private BigDecimal taxOverrideRate;

	public Boolean getIsTaxApplicable() { return isTaxApplicable != null ? isTaxApplicable : true; }
	public void setIsTaxApplicable(Boolean isTaxApplicable) { this.isTaxApplicable = isTaxApplicable; }
	public Boolean getTaxApplicable() { return getIsTaxApplicable(); }
	public void setTaxApplicable(Boolean taxApplicable) { setIsTaxApplicable(taxApplicable); }

	public String getTaxCategory() { return taxCategory != null ? taxCategory : "STANDARD_RATED"; }
	public void setTaxCategory(String taxCategory) { this.taxCategory = taxCategory; }

	public String getTaxCode() { return taxCode != null ? taxCode : "GST-18"; }
	public void setTaxCode(String taxCode) { this.taxCode = taxCode; }

	public String getTaxTreatment() { return taxTreatment != null ? taxTreatment : "TAXABLE"; }
	public void setTaxTreatment(String taxTreatment) { this.taxTreatment = taxTreatment; }

	public Boolean getIsTaxInclusive() { return isTaxInclusive != null ? isTaxInclusive : false; }
	public void setIsTaxInclusive(Boolean isTaxInclusive) { this.isTaxInclusive = isTaxInclusive; }
	public Boolean getTaxInclusive() { return getIsTaxInclusive(); }
	public void setTaxInclusive(Boolean taxInclusive) { setIsTaxInclusive(taxInclusive); }

	public LocalDate getTaxEffectiveFrom() { return taxEffectiveFrom; }
	public void setTaxEffectiveFrom(LocalDate taxEffectiveFrom) { this.taxEffectiveFrom = taxEffectiveFrom; }

	public LocalDate getTaxEffectiveTo() { return taxEffectiveTo; }
	public void setTaxEffectiveTo(LocalDate taxEffectiveTo) { this.taxEffectiveTo = taxEffectiveTo; }

	public Boolean getTaxOverrideAllowed() { return taxOverrideAllowed != null ? taxOverrideAllowed : false; }
	public void setTaxOverrideAllowed(Boolean taxOverrideAllowed) { this.taxOverrideAllowed = taxOverrideAllowed; }

	public BigDecimal getTaxOverrideRate() { return taxOverrideRate; }
	public void setTaxOverrideRate(BigDecimal taxOverrideRate) { this.taxOverrideRate = taxOverrideRate; }

	public Boolean getIsServiceProduct() { return isServiceProduct; }
	public void setIsServiceProduct(Boolean isServiceProduct) { this.isServiceProduct = isServiceProduct; }
	public Boolean getServiceProduct() { return isServiceProduct; }
	public void setServiceProduct(Boolean serviceProduct) { this.isServiceProduct = serviceProduct; }

	public String getServiceWorkflowPipeline() { return serviceWorkflowPipeline; }
	public void setServiceWorkflowPipeline(String serviceWorkflowPipeline) { this.serviceWorkflowPipeline = serviceWorkflowPipeline; }
	public String getServiceAttachedCustomers() { return serviceAttachedCustomers; }
	public void setServiceAttachedCustomers(String serviceAttachedCustomers) { this.serviceAttachedCustomers = serviceAttachedCustomers; }
	public String getServiceTerms() { return serviceTerms; }
	public void setServiceTerms(String serviceTerms) { this.serviceTerms = serviceTerms; }
	public String getServiceVideoUrl() { return serviceVideoUrl; }
	public void setServiceVideoUrl(String serviceVideoUrl) { this.serviceVideoUrl = serviceVideoUrl; }
	public String getServiceDocumentsJson() { return serviceDocumentsJson; }
	public void setServiceDocumentsJson(String serviceDocumentsJson) { this.serviceDocumentsJson = serviceDocumentsJson; }
}