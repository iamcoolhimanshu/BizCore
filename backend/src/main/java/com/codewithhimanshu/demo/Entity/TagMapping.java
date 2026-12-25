package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "tag_mapping")
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class TagMapping extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "tag_id")
	private Integer tagId;

	/** product_id | category_id | brand_id | variant_id etc. */
	@Column(name = "entity_id")
	private Integer entityId;

	/**
	 * Product | Category | SubCategory | Brand | Variant
	 */
	@Column(name = "entity_type")
	private String entityType;

	private String status;
}