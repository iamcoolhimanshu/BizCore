package com.codewithhimanshu.whatsapp.entity;

import lombok.*;
import javax.persistence.*;
import com.codewithhimanshu.demo.Entity.Extension;

@Entity
@Table(name = "whatsapp_group")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class WhatsAppGroup extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "group_name", nullable = false, length = 255)
	private String group_name;

	@Column(name = "wa_number", length = 30)
	private String wa_number;

	@Column(name = "account_name", length = 255)
	private String account_name;

	@Column(name = "deal_stage", length = 100)
	private String deal_stage;

	@Column(name = "owner", length = 100)
	private String owner;

	@Column(name = "region", length = 100)
	private String region;

	@Column(name = "status", length = 50)
	private String status;

	@Column(name = "group_type", length = 100)
	private String group_type;

	@Column(name = "description", columnDefinition = "TEXT")
	private String description;
}
