package com.codewithhimanshu.demo.Entity;

import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "rn_product_org_assignment", uniqueConstraints = {
		@UniqueConstraint(name = "uq_product_org", columnNames = { "product_id", "org_id" }) })
public class ProductOrgAssignment {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "product_id", nullable = false)
	private Integer productId;

	@Column(name = "org_id", nullable = false)
	private Long orgId;

	@Column(name = "org_name", length = 200)
	private String orgName;

	@Column(name = "is_home_org")
	private Boolean isHomeOrg = false;

	@Column(name = "assigned_by", length = 150)
	private String assignedBy;

	@CreationTimestamp
	@Column(name = "assigned_at", updatable = false)
	private LocalDateTime assignedAt;

	@Column(name = "account_id")
	private Long accountId;
}