package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "product_dynamic_attribute", indexes = { @Index(name = "idx_pda_product", columnList = "product_id"),
		@Index(name = "idx_pda_account", columnList = "account_id"),
		@Index(name = "idx_pda_key", columnList = "attr_key") })
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class ProductDynamicAttribute extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "product_id", nullable = false)
	private Integer productId;

	@Column(name = "attr_key", nullable = false, length = 100)
	private String attrKey;

	@Column(name = "attr_label", length = 200)
	private String attrLabel;

	@Column(name = "attr_value", columnDefinition = "TEXT")
	private String attrValue;

	@Column(name = "data_type", length = 20)
	private String dataType;

	@Column(name = "unit", length = 50)
	private String unit;

	@Column(name = "is_filterable")
	private Boolean isFilterable = false;

	@Column(name = "is_searchable")
	private Boolean isSearchable = false;

	@Column(name = "display_order")
	private Integer displayOrder = 0;

	@Column(name = "attr_group", length = 100)
	private String attrGroup;
}