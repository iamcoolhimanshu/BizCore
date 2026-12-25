package com.codewithhimanshu.geography.entity;

import lombok.Data;
import javax.persistence.*;

@Data
@Entity
@Table(name = "geography_definition", uniqueConstraints = @UniqueConstraint(columnNames = "org_id"))
public class GeographyDefinition {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "org_id", nullable = false, unique = true)
	private Long orgId;

	@Column(name = "field_definitions", columnDefinition = "TEXT")
	private String fieldDefinitions;

	@Column(name = "is_active")
	private Boolean isActive = true;
}