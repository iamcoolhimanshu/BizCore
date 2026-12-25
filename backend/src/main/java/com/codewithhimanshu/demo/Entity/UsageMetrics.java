package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "usage_metrics")
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class UsageMetrics extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "customer_id")
	private Integer customerId;

	@Column(name = "product_id")
	private Integer productId;

	@Column(name = "metric_date")
	private LocalDate metricDate;

	// API Calls / Storage / Users / Messages
	@Column(name = "metric_type")
	private String metricType;

	@Column(name = "usage_quantity")
	private Long usageQuantity;
}