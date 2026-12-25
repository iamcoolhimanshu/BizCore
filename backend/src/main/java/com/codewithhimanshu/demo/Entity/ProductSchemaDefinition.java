package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "product_schema_definition", uniqueConstraints = @UniqueConstraint(columnNames = { "category_key",
		"account_id" }))
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class ProductSchemaDefinition extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "category_key", nullable = false, length = 100)
	private String categoryKey;

	@Column(name = "category_label", length = 200)
	private String categoryLabel;

	@Column(name = "field_definitions", columnDefinition = "TEXT")
	private String fieldDefinitions;

	@Column(name = "variant_axes", columnDefinition = "TEXT")
	private String variantAxes;

	@Column(name = "filter_fields", columnDefinition = "TEXT")
	private String filterFields;

	@Column(name = "seo_hints", columnDefinition = "TEXT")
	private String seoHints;

	@Column(name = "schema_source", length = 50)
	private String schemaSource;

	@Column(name = "schema_version")
	private Integer schemaVersion = 1;

	@Column(name = "is_active")
	private Boolean isActive = true;
}