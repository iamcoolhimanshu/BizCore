package com.codewithhimanshu.emailsequence.entity;

import lombok.*;
import javax.persistence.*;
import com.codewithhimanshu.demo.Entity.Extension;

@Entity
@Table(name = "email_contact")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class EmailContact extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "list_name", length = 255)
	private String list_name;

	@Column(name = "list_id", length = 100)
	private String list_id;

	@Column(name = "recipient_email", nullable = false, length = 255)
	private String recipient_email;

	@Column(name = "first_name", length = 100)
	private String first_name;

	@Column(name = "last_name", length = 100)
	private String last_name;

	@Column(name = "company", length = 255)
	private String company;

	@Column(name = "phone", length = 30)
	private String phone;

	@Column(name = "custom_fields", columnDefinition = "TEXT")
	private String custom_fields;

	@Column(name = "status", length = 50)
	private String status;
}
