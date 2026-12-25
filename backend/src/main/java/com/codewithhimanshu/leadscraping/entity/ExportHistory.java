package com.codewithhimanshu.leadscraping.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "export_history")
@JsonIgnoreProperties(ignoreUnknown = true)
public class ExportHistory {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "export_type", nullable = false, length = 30)
	private String exportType;

	@Column(name = "exported_by")
	private Long exportedBy;

	@Column(name = "record_count")
	private Integer recordCount;

	@Column(name = "status", length = 20)
	private String status;

	@Column(name = "error_message", length = 1000)
	private String errorMessage;

	@Column(name = "filter_status", length = 30)
	private String filterStatus;

	@Column(name = "org_id")
	private Long orgId;

	@Column(name = "exported_at")
	private LocalDateTime exportedAt;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;
}