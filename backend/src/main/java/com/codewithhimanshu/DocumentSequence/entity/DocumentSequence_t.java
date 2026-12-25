package com.codewithhimanshu.DocumentSequence.entity;

import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "rn_document_sequence", uniqueConstraints = @UniqueConstraint(name = "UK_doc_seq_code_account", columnNames = {
		"sequence_code", "account_id" }))
public class DocumentSequence_t {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "sequence_name", nullable = false, length = 200)
	private String sequenceName;

	@Column(name = "sequence_code", nullable = false, length = 50)
	private String sequenceCode;

	@Column(name = "prefix", nullable = false, length = 50)
	private String prefix;

	@Column(name = "suffix", length = 50)
	private String suffix;

	@Column(name = "seq_separator")
	private String separator;

	@Column(name = "starting_no")
	private Long startingNo = 1L;

	@Column(name = "current_no")
	private Long currentNo = 1L;

	@Column(name = "sequence_size")
	private Integer sequenceSize = 4;

	@Column(name = "demonstration", length = 300)
	private String demonstration;

	@Column(name = "description", length = 1000)
	private String description;

	@Column(name = "account_id")
	private Long accountId;

	@Column(name = "created_by", length = 100)
	private String createdBy;

	@Column(name = "updated_by", length = 100)
	private String updatedBy;

	@CreationTimestamp
	@Column(name = "created_at", updatable = false)
	private LocalDateTime createdAt;

	@UpdateTimestamp
	@Column(name = "updated_at")
	private LocalDateTime updatedAt;
}