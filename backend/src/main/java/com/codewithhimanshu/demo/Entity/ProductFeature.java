package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.time.LocalDateTime;

@Entity
@Table(name = "product_feature")
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class ProductFeature extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "product_id")
	private Integer productId;

	@Column(name = "feature_name")
	private String featureName;

	@Column(name = "feature_code")
	private String featureCode;

	// Functional / AI / Automation
	@Column(name = "feature_type")
	private String featureType;

	@Column(name = "ai_enabled")
	private Boolean aiEnabled;

	@Column(name = "automation_enabled")
	private Boolean automationEnabled;

	@Column(name = "procurement_required")
	private Boolean procurementRequired;

	@Column(columnDefinition = "TEXT")
	private String description;

	private String status;
}