package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "locator_structure_hdr", uniqueConstraints = @UniqueConstraint(name = "uq_lsh_name_org", columnNames = {
		"structure_name", "org_id" }))
public class LocatorStructureHdr extends Extension {

	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "structure_name", nullable = false, length = 100)
	private String structureName;

	@Column(name = "description", columnDefinition = "TEXT")
	private String description;

	@Column(name = "org_id", nullable = false, length = 50)
	private String orgId;

	@Column(name = "loc_separator")
	private String separator;

	@Column(name = "validation_mode", length = 20)
	private String validationMode = "PREDEFINED";

	@Column(name = "status", length = 20)
	private String status = "ACTIVE";
}