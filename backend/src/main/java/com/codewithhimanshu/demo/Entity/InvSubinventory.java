package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "inv_subinventory", uniqueConstraints = @UniqueConstraint(name = "uq_sub_code_org", columnNames = {
		"subinventory_code", "org_id" }))
public class InvSubinventory extends Extension {

	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "org_id", nullable = false, length = 50)
	private String orgId;

	@Column(name = "org_name", length = 100)
	private String orgName;

	@Column(name = "warehouse_id", nullable = false)
	private Integer warehouseId;

	@Column(name = "subinventory_code", nullable = false, length = 50)
	private String subinventoryCode;

	@Column(name = "subinventory_name", nullable = false, length = 150)
	private String subinventoryName;

	@Column(name = "locator_controlled", nullable = false)
	private Boolean locatorControlled = false;

	@Column(name = "locator_structure_id")
	private Integer locatorStructureId;

	@Column(name = "allow_dynamic_locator")
	private Boolean allowDynamicLocator = false;

	@Column(name = "default_locator_id")
	private Integer defaultLocatorId;

	@Column(name = "locator_validation_mode", length = 20)
	private String locatorValidationMode = "STRICT";

	@Column(name = "subinventory_type", length = 50)
	private String subinventoryType;

	@Column(name = "status", length = 20)
	private String status = "ACTIVE";

	@Column(name = "description", columnDefinition = "TEXT")
	private String description;
}