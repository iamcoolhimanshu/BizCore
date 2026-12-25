package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "locator_value_master", uniqueConstraints = @UniqueConstraint(name = "uq_lvm_seg_code", columnNames = {
		"segment_id", "value_code" }))
public class LocatorValueMaster extends Extension {

	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "segment_id")
	private Integer segmentId;

	@Column(name = "structure_id", nullable = false)
	private Integer structureId;

	@Column(name = "value_code", nullable = false, length = 50)
	private String valueCode;

	@Column(name = "value_description", length = 200)
	private String valueDescription;

	@Column(name = "sort_order")
	private Integer sortOrder;

	@Column(name = "status", length = 20)
	private String status = "ACTIVE";

	@Column(name = "value_size", length = 50)
	private String size;

	@Column(name = "capacity")
	private Double capacity;

	@Column(name = "is_active")
	private Boolean isActive = true;
}