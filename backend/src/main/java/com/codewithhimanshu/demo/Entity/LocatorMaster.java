package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "locator_master", uniqueConstraints = @UniqueConstraint(name = "uq_lm_sub_code", columnNames = {
		"subinventory_id", "locator_code" }))
public class LocatorMaster extends Extension {

	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "subinventory_id", nullable = false)
	private Integer subinventoryId;

	@Column(name = "structure_id", nullable = false)
	private Integer structureId;

	@Column(name = "org_id", nullable = false, length = 50)
	private String orgId;

	@Column(name = "locator_code", nullable = false, length = 200)
	private String locatorCode;

	@Column(name = "seg1_value", length = 50)
	private String seg1Value;

	@Column(name = "seg2_value", length = 50)
	private String seg2Value;

	@Column(name = "seg3_value", length = 50)
	private String seg3Value;

	@Column(name = "seg4_value", length = 50)
	private String seg4Value;

	@Column(name = "seg5_value", length = 50)
	private String seg5Value;

	@Column(name = "seg6_value", length = 50)
	private String seg6Value;

	@Column(name = "seg7_value", length = 50)
	private String seg7Value;

	@Column(name = "seg8_value", length = 50)
	private String seg8Value;

	@Column(name = "description", columnDefinition = "TEXT")
	private String description;

	@Column(name = "max_capacity")
	private Double maxCapacity;

	@Column(name = "status", length = 20)
	private String status = "ACTIVE";

	@Column(name = "is_dynamic")
	private Boolean isDynamic = false;
}