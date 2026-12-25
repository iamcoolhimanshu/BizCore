package com.codewithhimanshu.department.entity;

import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "rn_department_master")
public class Department {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "account_id")
	private Long accountId;

	@Column(name = "department_code", length = 50, nullable = false)
	private String departmentCode;

	@Column(name = "department_name", length = 200, nullable = false)
	private String departmentName;

	@Column(name = "department_type", length = 100)
	private String departmentType;

	@Column(name = "department_head", length = 200)
	private String departmentHead;

	@Column(name = "parent_department", length = 200)
	private String parentDepartment;

	@Column(name = "location_branch", length = 200)
	private String locationBranch;

	@Column(name = "description", length = 500)
	private String description;

	@Column(name = "status", length = 30)
	private String status = "ACTIVE";

	@Column(name = "created_by")
	private Long createdBy;

	@Column(name = "updated_by")
	private Long updatedBy;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;

	@UpdateTimestamp
	@Column(name = "updated_at")
	private LocalDateTime updatedAt;
}
