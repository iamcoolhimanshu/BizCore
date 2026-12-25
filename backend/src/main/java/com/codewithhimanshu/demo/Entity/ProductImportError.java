package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.time.LocalDateTime;

@Entity
@Table(name = "product_import_error")
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class ProductImportError extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "job_id")
	private Integer jobId;

	@Column(name = "row_no")   
	private Integer rowNumber;

	@Column(name = "error_message", columnDefinition = "TEXT")
	private String errorMessage;
}