package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "variant_value_master")
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class VariantValueMaster extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "variant_type_id")
	private Integer variantTypeId;

	@Column(name = "value_code")
	private String valueCode;

	@Column(name = "value_name")
	private String valueName;

	/** Optional hex color for color-type variants */
	@Column(name = "hex_color")
	private String hexColor;

	@Column(name = "display_order")
	private Integer displayOrder;

	private String status;
}