package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "industry_vertical")
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class IndustryVertical extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "vertical_code", unique = true)
	private String verticalCode;

	@Column(name = "vertical_name")
	private String verticalName;

	@Column(name = "business_segment_id")
	private Integer businessSegmentId;

	private String status;
}