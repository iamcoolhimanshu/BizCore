package com.codewithhimanshu.emailsequence.entity;

import lombok.*;
import javax.persistence.*;
import com.codewithhimanshu.demo.Entity.Extension;
import com.fasterxml.jackson.annotation.JsonProperty;

@Entity
@Table(name = "email_step")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class EmailStep extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "sequence_id", nullable = false, length = 100)
	private String sequence_id;

	@Column(name = "email_subject", nullable = false, length = 255)
	private String email_subject;

	@Column(name = "email_body", columnDefinition = "TEXT")
	private String email_body;

	@Column(name = "send_delay_days")
	private Integer send_delay_days;

	@Column(name = "trigger_type", length = 100)
	private String trigger_type;

	@Column(name = "email_order")
	private Integer email_order;

	@Column(name = "from_name", length = 255)
	private String from_name;

	@Column(name = "from_email", length = 255)
	private String from_email;

	@JsonProperty("is_active")
	@Column(name = "active")
	private Boolean active;

	@Column(name = "notes", columnDefinition = "TEXT")
	private String notes;
}