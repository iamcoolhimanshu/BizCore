package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "product_category")
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class ProductCategory extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "category_code")
	private String categoryCode;

	@Column(name = "category_name")
	private String categoryName;

	@Column(name = "parent_category_id")
	private Integer parentCategoryId;

	@Column(name = "category_level")
	private Integer categoryLevel;

	// "Parent" | "Child" | "SubChild"
	@Column(name = "category_type")
	private String categoryType;

	@Column(name = "display_order")
	private Integer displayOrder;

	@Column(name = "icon_url")
	private String iconUrl;

	@Column(name = "image_url")
	private String imageUrl;

	@Column(columnDefinition = "TEXT")
	private String description;

	private String status;
}