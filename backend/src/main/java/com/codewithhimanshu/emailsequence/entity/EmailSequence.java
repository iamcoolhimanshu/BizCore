package com.codewithhimanshu.emailsequence.entity;

import lombok.*;
import javax.persistence.*;
import com.codewithhimanshu.demo.Entity.Extension;
import com.fasterxml.jackson.annotation.JsonProperty;

@Entity
@Table(name = "email_sequence")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class EmailSequence extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "sequence_name", nullable = false, length = 255)
	private String sequence_name;

	@Column(name = "campaign_id", length = 100)
	private String campaign_id;

	@Column(name = "from_name", length = 255)
	private String from_name;

	@Column(name = "from_email", nullable = false, length = 255)
	private String from_email;

	@Column(name = "reply_to_email", length = 255)
	private String reply_to_email;

	@Column(name = "status", length = 50)
	private String status;

	@Column(name = "trigger_type", length = 100)
	private String trigger_type;

	@Column(name = "description", columnDefinition = "TEXT")
	private String description;

	@JsonProperty("is_ab_test")
	@Column(name = "ab_test")
	private Boolean abTest;

	@Column(name = "ab_test_variant", length = 255)
	private String ab_test_variant;
}