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
public class Calls extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	private String call_type;
	private String call_owner;
	private String reminder;
	private String related_to;
	private String subject;

	@Column(name = "call_to_")
	private String contact_name;

	@Column(name = "call_start_time")
	private String call_date;

	@Column(name = "outgoing_call_status_")
	private String status;

	@Column(name = "call_agenda")
	private String notes;

	private String phone;

	private String call_purpose;

	@Column(name = "lead_id")
	@JsonProperty("lead_id")
	private Integer leadId;
}