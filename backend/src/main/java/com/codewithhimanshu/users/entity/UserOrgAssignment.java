package com.codewithhimanshu.users.entity;

import lombok.Data;

import javax.persistence.*;
import java.util.Date;

@Data
@Entity
@Table(name = "user_org_assignments", uniqueConstraints = 
               @UniqueConstraint(columnNames = { "user_id", "account_id" }))
public class UserOrgAssignment {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "user_id", nullable = false)
	private Long userId;

	@Column(name = "account_id", nullable = false)
	private Long accountId;

	@Column(name = "assigned_by")
	private Long assignedBy;

	@Column(name = "assigned_at")
	@Temporal(TemporalType.TIMESTAMP)
	private Date assignedAt = new Date();
}
