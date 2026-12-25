package com.codewithhimanshu.manufacturing.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.codewithhimanshu.WhoCollumn.Who_collumn;
import lombok.Data;
import lombok.EqualsAndHashCode;

import javax.persistence.*;

/**
 * Manufacturing Type Master (Discrete, Process, Project, etc.)
 */
@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "rn_mfg_type_master")
public class MfgType extends Who_collumn {

	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "mfg_type_code", nullable = false, unique = true, length = 50)
	private String mfgTypeCode;

	@Column(name = "mfg_type_name", nullable = false, length = 150)
	private String mfgTypeName;

	@Column(name = "description", length = 500)
	private String description;

	@Column(name = "status", length = 30)
	private String status = "Active";

	@Column(name = "is_active")
	private Boolean isActive = true;

}
