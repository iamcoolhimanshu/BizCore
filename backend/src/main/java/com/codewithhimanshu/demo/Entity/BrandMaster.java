package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "brand_master")
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class BrandMaster extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "brand_code", unique = true)
	private String brandCode;

	@Column(name = "brand_name")
	private String brandName;

	@Column(name = "short_name")
	private String shortName;

	@Column(name = "logo_url", columnDefinition = "TEXT")
	private String logoUrl;

	@Column(name = "brand_icon_url", columnDefinition = "TEXT")
	private String brandIconUrl;

	@Column(name = "primary_color")
	private String primaryColor;

	@Column(name = "secondary_color")
	private String secondaryColor;

	// Comma-separated category IDs
	@Column(name = "category_ids", columnDefinition = "TEXT")
	private String categoryIds;

	// Comma-separated sub-category IDs
	@Column(name = "sub_category_ids", columnDefinition = "TEXT")
	private String subCategoryIds;

	private String website;

	@Column(name = "support_email")
	private String supportEmail;

	@Column(name = "support_phone")
	private String supportPhone;

	@Column(name = "country_of_origin")
	private String countryOfOrigin;

	@Column(name = "loyalty_enabled")
	private Boolean loyaltyEnabled;

	@Column(name = "coupon_enabled")
	private Boolean couponEnabled;

	private String status;
}