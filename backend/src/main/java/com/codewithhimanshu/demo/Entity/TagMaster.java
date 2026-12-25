package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "tag_master")
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class TagMaster extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "tag_code", unique = true)
	private String tagCode;

	@Column(name = "tag_name")
	private String tagName;

	/**
	 * Seasonal | Trending | Clearance | Promotional | New Arrival | Sale
	 */
	@Column(name = "tag_type")
	private String tagType;

	/**
	 * Global | Category | SubCategory | Brand | Product | Variant
	 */
	@Column(name = "tag_scope")
	private String tagScope;

	private String status;
}