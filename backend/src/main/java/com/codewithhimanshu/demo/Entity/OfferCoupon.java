package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "offer_coupon", indexes = {

		@Index(name = "idx_offer_coupon_code", columnList = "coupon_code"),
		@Index(name = "idx_offer_coupon_account_id", columnList = "account_id"),
		@Index(name = "idx_offer_coupon_status", columnList = "status"), })
public class OfferCoupon extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	private String offer_name;
	private String offer_type;
	private String coupon_code;
	private String discount_value;
	private String channels;
	private String status;
	private String valid_from;
	private String valid_to;
	private String eligibility;
	private String stackable;
	private Integer issued_count;
	private Integer redeemed_count;

	private String min_spend;
	private String max_uses;
	private String segment_target;
	private String coupon_type;
	private String applicability;
	private String display_product_images;

	@Column(columnDefinition = "TEXT")
	private String specific_products;

	private String qualifying_criteria;

	@Column(columnDefinition = "TEXT")
	private String qualifying_value;

	private String applicable_on;
}