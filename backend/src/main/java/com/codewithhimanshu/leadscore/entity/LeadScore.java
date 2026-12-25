package com.codewithhimanshu.leadscore.entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;
import com.codewithhimanshu.demo.Entity.Extension;

@Entity
@Table(name = "lead_score")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class LeadScore extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "contact_id")
	private Integer contactId;

	@Column(name = "lead_id")
	private Integer leadId;

	@Column(name = "current_score")
	private Integer currentScore = 0;

	@Column(name = "last_updated")
	private LocalDateTime lastUpdated;

	@Column(name = "status", length = 50)
	private String status;
}