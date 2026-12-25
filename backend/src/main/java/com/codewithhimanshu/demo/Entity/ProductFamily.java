package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "product_family")
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class ProductFamily extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "family_code", unique = true)
	private String familyCode;

	@Column(name = "family_name")
	private String familyName;

	@Column(name = "category_id")
	private Integer categoryId;

	@Column(name = "sub_category_id")
	private Integer subCategoryId;

	@Column(name = "brand_id")
	private Integer brandId;

	@Column(columnDefinition = "TEXT")
	private String description;

	private String status;
}