package com.codewithhimanshu.whatsapp.entity;

import lombok.*;
import javax.persistence.*;
import com.codewithhimanshu.demo.Entity.Extension;

@Entity
@Table(name = "whatsapp_insight")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class WhatsAppInsight extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "group_id", nullable = false, length = 100)
	private String group_id;

	@Column(name = "insight_type", nullable = false, length = 100)
	private String insight_type;

	@Column(name = "summary", columnDefinition = "TEXT", nullable = false)
	private String summary;

	@Column(name = "action_items", columnDefinition = "TEXT")
	private String action_items;

	@Column(name = "risk_level", length = 50)
	private String risk_level;

	@Column(name = "buying_signal", length = 255)
	private String buying_signal;

	@Column(name = "sentiment", length = 50)
	private String sentiment;

	@Column(name = "generated_date", length = 30)
	private String generated_date;
}
