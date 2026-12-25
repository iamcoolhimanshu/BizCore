package com.codewithhimanshu.emailsequence.entity;

import lombok.*;
import javax.persistence.*;
import com.codewithhimanshu.demo.Entity.Extension;

@Entity
@Table(name = "email_campaign_run")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class EmailCampaignRun extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "sequence_id", nullable = false, length = 100)
	private String sequence_id;

	@Column(name = "list_id", length = 100)
	private String list_id;

	@Column(name = "run_name", nullable = false, length = 255)
	private String run_name;

	@Column(name = "scheduled_at", length = 50)
	private String scheduled_at;

	@Column(name = "status", length = 50)
	private String status;

	@Column(name = "send_limit_per_day")
	private Integer send_limit_per_day;

	@Column(name = "notes", columnDefinition = "TEXT")
	private String notes;
}
