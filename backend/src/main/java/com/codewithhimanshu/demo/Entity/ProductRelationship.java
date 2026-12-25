package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.time.LocalDateTime;

@Entity
@Table(name = "product_relationship")
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class ProductRelationship extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "parent_product_id")
	private Integer parentProductId;

	@Column(name = "child_product_id")
	private Integer childProductId;

	@Column(name = "relationship_type")
	private String relationshipType;

	@Column(name = "dependency_required")
	private Boolean dependencyRequired;

	@Column(name = "display_order")
	private Integer displayOrder;

	@Column(name = "priority")
	private Integer priority = 0;

	@Column(name = "sequence")
	private Integer sequence = 0;

	@Column(name = "weightage")
	private Double weightage = 1.0;

	@Column(name = "mandatory")
	private Boolean mandatory = false;

	@Column(name = "start_date")
	private java.time.LocalDate startDate;

	@Column(name = "end_date")
	private java.time.LocalDate endDate;

	@Column(name = "status")
	private String status = "ACTIVE";
}