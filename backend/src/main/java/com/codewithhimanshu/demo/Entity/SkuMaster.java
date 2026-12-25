package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class SkuMaster extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "sku_type")
	private String skuType;

	@Column(name = "item_code")
	private String itemCode;

	@Column(name = "item_name")
	private String itemName;

	@Column(name = "item_description", columnDefinition = "TEXT")
	private String itemDescription;

	@Column(name = "sku_name")
	private String skuName;

	@Column(name = "sku_code")
	private String skuCode;

	@Column(name = "sku_description", columnDefinition = "TEXT")
	private String skuDescription;

	@Column(name = "sku_image")
	private String skuImage;
}