package com.codewithhimanshu.pipeline.entity;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "deal_pipeline_master")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DealPipelineMaster {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@JsonAlias({ "company_id" })
	@Column(name = "company_id")
	private Long companyId;

	@JsonAlias({ "bu_code" })
	@Column(name = "bu_code", length = 50)
	private String buCode;

	@JsonAlias({ "product_code" })
	@Column(name = "product_code", length = 50)
	private String productCode;

	@JsonAlias({ "pipeline_name" })
	@Column(name = "pipeline_name", length = 255, nullable = false)
	private String pipelineName;

	@JsonAlias({ "pipeline_code" })
	@Column(name = "pipeline_code", length = 100, unique = true)
	private String pipelineCode;

	@JsonAlias({ "version_no" })
	@Column(name = "version_no", length = 20)
	private String versionNo;

	@JsonAlias({ "is_active", "isActive" })
	@JsonProperty("isActive")
	@Column(name = "is_active")
	private boolean isActive;

	@JsonAlias({ "stages_json" })
	@Column(name = "stages_json", columnDefinition = "TEXT")
	private String stagesJson;

	@JsonAlias({ "pipeline_snapshot_json" })
	@Column(name = "pipeline_snapshot_json", columnDefinition = "TEXT")
	private String pipelineSnapshotJson;

	@JsonAlias({ "created_at" })
	@Column(name = "created_at")
	private LocalDateTime createdAt;

	@JsonAlias({ "updated_at" })
	@Column(name = "updated_at")
	private LocalDateTime updatedAt;

	@JsonAlias({ "account_id" })
	@Column(name = "account_id")
	private Long accountId;

	@JsonAlias({ "org_id" })
	@Column(name = "org_id", length = 100)
	private String orgId;

	@PrePersist
	public void prePersist() {
		if (this.createdAt == null)
			this.createdAt = LocalDateTime.now();
		this.updatedAt = LocalDateTime.now();
		if (this.versionNo == null)
			this.versionNo = "1";
	}

	@PreUpdate
	public void preUpdate() {
		this.updatedAt = LocalDateTime.now();
	}
}