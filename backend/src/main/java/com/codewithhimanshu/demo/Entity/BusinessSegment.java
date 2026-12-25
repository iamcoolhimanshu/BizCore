package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "business_segment")
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class BusinessSegment extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "segment_code", unique = true)
	private String segmentCode;

	@Column(name = "segment_name")
	private String segmentName;

	@Column(columnDefinition = "TEXT")
	private String description;

	private String status;
}