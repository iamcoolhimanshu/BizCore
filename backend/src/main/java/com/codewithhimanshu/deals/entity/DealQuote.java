package com.codewithhimanshu.deals.entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "deal_quote")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DealQuote {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	private Integer dealId;

	private Integer leadId;

	private String subject;
	private String quoteStage;
	private String validUntil;
	private String contactName;
	private String companyName;

	@Column(name = "quotation_date")
	private String quotationDate;

	@Column(name = "quotation_number", length = 100)
	private String quotationNumber;

	private String quoteOwner;

	@Column(name = "shipping_rule", length = 200)
	private String shippingRule;

	@Column(name = "incoterm", length = 100)
	private String incoterm;

	@Column(name = "tax_category", length = 200)
	private String taxCategory;

	@Column(name = "sales_tax_template", length = 200)
	private String salesTaxTemplate;

	@Column(name = "tax_amount")
	private Double taxAmount;

	private String currencyCode;
	private Double exchangeRate;
	private String currencySource;
	private Double baseAmount;
	private Double subTotal;
	private Double discount;
	private Double tax;
	private Double adjustment;
	private Double grandTotal;

	@Column(name = "rounding_adjustment")
	private Double roundingAdjustment;

	@Column(name = "rounded_total")
	private Double roundedTotal;

	@Column(name = "disable_rounded_total")
	private Boolean disableRoundedTotal;

	private Double discountPct;

	@Column(name = "billing_street", length = 300)
	private String billingStreet;

	@Column(name = "billing_city", length = 100)
	private String billingCity;

	@Column(name = "billing_state", length = 100)
	private String billingState;

	@Column(name = "billing_country", length = 100)
	private String billingCountry;

	@Column(name = "billing_pincode", length = 20)
	private String billingPincode;

	@Column(name = "shipping_street", length = 300)
	private String shippingStreet;

	@Column(name = "shipping_city", length = 100)
	private String shippingCity;

	@Column(name = "shipping_state", length = 100)
	private String shippingState;

	@Column(name = "shipping_country", length = 100)
	private String shippingCountry;

	@Column(name = "shipping_pincode", length = 20)
	private String shippingPincode;

	@Column(columnDefinition = "TEXT")
	private String productsJson;

	@Column(columnDefinition = "TEXT")
	private String termsAndConditions;

	@Column(columnDefinition = "TEXT")
	private String description;

	@Column(name = "sequence_no", length = 100)
	private String sequenceNo;

	private LocalDateTime createdAt;

	private Long createdBy;
	private Long updatedBy;
	private LocalDateTime updatedAt;
}