package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.time.LocalDateTime;

@Entity
@Table(name = "product_ai_parse_job")
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class ProductAiParseJob extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "file_name", length = 500)
	private String fileName;

	@Column(name = "file_type", length = 20)
	private String fileType;

	@Column(name = "status", length = 30)
	private String status = "PENDING";

	@Column(name = "total_rows")
	private Integer totalRows;

	@Column(name = "success_count")
	private Integer successCount = 0;

	@Column(name = "error_count")
	private Integer errorCount = 0;

	@Column(name = "enriched_count")
	private Integer enrichedCount = 0;

	@Column(name = "detected_schema", columnDefinition = "TEXT")
	private String detectedSchema;

	@Column(name = "parse_summary", columnDefinition = "TEXT")
	private String parseSummary;

	@Column(name = "started_at")
	private LocalDateTime startedAt;

	@Column(name = "completed_at")
	private LocalDateTime completedAt;

	@Column(name = "current_stage", length = 50)
	private String currentStage;

	@Column(name = "ai_model", length = 100)
	private String aiModel;
}