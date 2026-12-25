package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@Table(name = "rn_related_item_t")
@JsonIgnoreProperties(ignoreUnknown = true)
public class RelatedItem extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	// ── Item Linkage ──
	@Column(name = "primary_item_code")
	private String primaryItemCode;

	@Column(name = "primary_item_name")
	private String primaryItemName;

	@Column(name = "related_item_code")
	private String relatedItemCode;

	@Column(name = "related_item_name")
	private String relatedItemName;

	// ── Relationship ──
	@Column(name = "relationship_type")
	private String relationshipType; // Substitute, Alternative, Cross Sell, Up Sell, Accessory, Complementary,
										// Bundle, Replacement, Frequently Bought Together, Required Component,
										// Optional Component

	@Column(name = "relation_direction")
	private String relationDirection; // One Way, Two Way

	@Column(name = "priority")
	private Integer priority;

	@Column(name = "sequence_number")
	private Integer sequenceNumber;

	// ── Validity ──
	@Column(name = "effective_from_date")
	private String effectiveFromDate;

	@Column(name = "effective_to_date")
	private String effectiveToDate;

	@Column(name = "status")
	private String status = "Active"; // Active, Inactive

	// ── Quantity Rules ──
	@Column(name = "minimum_quantity")
	private Integer minimumQuantity;

	@Column(name = "maximum_quantity")
	private Integer maximumQuantity;

	@Column(name = "recommended_quantity")
	private Integer recommendedQuantity;

	@Column(name = "quantity_ratio")
	private String quantityRatio;

	// ── Targeting ──
	@Column(name = "customer_type")
	private String customerType; // B2B, B2C, Both

	@Column(name = "customer_segment", columnDefinition = "TEXT")
	private String customerSegment; // comma-separated multi-select

	@Column(name = "sales_channel", columnDefinition = "TEXT")
	private String salesChannel; // comma-separated multi-select

	@Column(name = "region")
	private String region;

	@Column(name = "price_list")
	private String priceList;

	@Column(name = "discount_group")
	private String discountGroup;

	// ── Flags ──
	@Column(name = "promotion_applicable")
	private Boolean promotionApplicable = false;

	@Column(name = "auto_add_to_order")
	private Boolean autoAddToOrder = false;

	@Column(name = "allow_replacement")
	private Boolean allowReplacement = false;

	@Column(name = "stock_validation_required")
	private Boolean stockValidationRequired = false;

	@Column(name = "warehouse_scope", columnDefinition = "TEXT")
	private String warehouseScope; // comma-separated multi-select

	// ── Recommendation ──
	@Column(name = "recommendation_rule")
	private String recommendationRule; // Manual, Rule Based, AI Based

	@Column(name = "recommendation_score")
	private Double recommendationScore;

	@Column(name = "reason_message", columnDefinition = "TEXT")
	private String reasonMessage;
}