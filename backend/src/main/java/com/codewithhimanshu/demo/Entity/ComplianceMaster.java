package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "compliance_master")
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class ComplianceMaster extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "compliance_code", unique = true)
	private String complianceCode;

	@Column(name = "compliance_name")
	private String complianceName;

	@Column(columnDefinition = "TEXT")
	private String description;

	private String status;
}