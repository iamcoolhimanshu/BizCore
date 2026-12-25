package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.time.LocalDate;

@Entity
@Table(name = "offer_master")
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class OfferMaster extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "offer_code", unique = true)
	private String offerCode;

	@Column(name = "offer_name")
	private String offerName;

	/** Percentage | Flat | BOGO | Combo */
	@Column(name = "offer_type")
	private String offerType;

	@Column(name = "discount_value")
	private Double discountValue;

	@Column(name = "start_date")
	private LocalDate startDate;

	@Column(name = "end_date")
	private LocalDate endDate;

	/** Comma-separated category IDs */
	@Column(name = "category_ids", columnDefinition = "TEXT")
	private String categoryIds;

	/** Comma-separated brand IDs */
	@Column(name = "brand_ids", columnDefinition = "TEXT")
	private String brandIds;

	/** Comma-separated product IDs */
	@Column(name = "product_ids", columnDefinition = "TEXT")
	private String productIds;

	private String status;
}