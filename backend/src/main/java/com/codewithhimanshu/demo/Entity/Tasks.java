package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;
import java.util.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class Tasks extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	private String status;
	private String company;
	private String description;
	private boolean reminder;
	private String due_date;
	private String priority;
	private String presales;
	private String subject;
	private String task_owner;
	private String contact;

	@Column(name = "lead_id")
	@JsonProperty("lead_id")
	private Integer leadId;

	@Column(name = "repeatt")
	private boolean repeat;
}