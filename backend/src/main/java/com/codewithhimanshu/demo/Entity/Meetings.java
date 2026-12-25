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
public class Meetings extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	private boolean all_day;
	private String reminder;
	private String presales;
	private String host;
	private String repeatt;

	// frontend "title" → DB "new_meetings"
	@Column(name = "new_meetings")
	private String title;

	// frontend "meeting_date" → DB "fromm"
	@Column(name = "fromm")
	private String meeting_date;

	// frontend "duration" → DB "too"
	@Column(name = "too")
	private String duration;

	// new fields frontend sends
	private String contact;
	private String location;
	private String meeting_type;
	private String meeting_link;
	private String status;
	private String notes;

	@Column(name = "lead_id")
	@JsonProperty("lead_id")
	private Integer leadId;
}