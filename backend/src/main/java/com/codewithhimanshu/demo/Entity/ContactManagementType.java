package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;

@Entity
@Data
@Table(name = "contact_management_type_master")
public class ContactManagementType {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "management_type_id")
	private Integer managementTypeId;

	@Column(name = "management_type_name", nullable = false, length = 100)
	private String managementTypeName;

	@Column(name = "description", columnDefinition = "TEXT")
	private String description;

	@Column(name = "status", nullable = false)
	private Boolean status = true;
}