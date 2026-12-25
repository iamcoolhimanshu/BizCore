package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "variant_type_master")
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class VariantTypeMaster extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "type_code", unique = true)
	private String typeCode;

	@Column(name = "type_name")
	private String typeName;

	@Column(columnDefinition = "TEXT")
	private String description;

	private String status;
}