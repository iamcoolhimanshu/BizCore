package com.codewithhimanshu.databank.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "databank_master", indexes = { @Index(name = "idx_dbm_org", columnList = "org_id"),
		@Index(name = "idx_dbm_status", columnList = "status"),
		@Index(name = "idx_dbm_category", columnList = "category"),
		@Index(name = "idx_dbm_created_at", columnList = "created_at") })
@JsonIgnoreProperties(ignoreUnknown = true)
public class DataBankMaster {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "databank_name", length = 255)
	private String databankName;

	@Column(name = "name", length = 255)
	private String name;

	@Column(name = "description", length = 2000)
	private String description;

	@Column(name = "source", length = 50)
	private String source;

	@Column(name = "keyword", length = 300)
	private String keyword;

	@Column(name = "category", length = 150)
	private String category;

	@Column(name = "city", length = 150)
	private String city;

	@Column(name = "state", length = 150)
	private String state;

	@Column(name = "country", length = 150)
	private String country;

	@Column(name = "total_records")
	private Integer totalRecords = 0;

	@Column(name = "json_file_path", length = 1000)
	private String jsonFilePath;

	@Column(name = "status", length = 30)
	private String status = "CREATING";

	@Column(name = "error_message", length = 1000)
	private String errorMessage;

	@Column(name = "org_id")
	private Long orgId;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;

	@UpdateTimestamp
	@Column(name = "updated_at")
	private LocalDateTime updatedAt;
}