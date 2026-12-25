package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "loyalty_master")
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class LoyaltyMaster extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "brand_id")
	private Integer brandId;

	@Column(name = "product_id")
	private Integer productId;

	/** Points earned per unit */
	@Column(name = "points_per_unit")
	private Integer pointsPerUnit;

	/** Gold | Silver | Bronze */
	@Column(name = "tier")
	private String tier;

	@Column(name = "min_purchase_value")
	private Double minPurchaseValue;

	private String status;
}