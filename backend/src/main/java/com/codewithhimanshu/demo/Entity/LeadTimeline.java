package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class LeadTimeline {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "lead_id")
	private Integer leadId;

	private String event_type;

	@Column(columnDefinition = "TEXT")
	private String description;

	private String performed_by;

	private String old_value;
	private String new_value;

	private String created_at;
}