package com.codewithhimanshu.templates.entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "email_templates")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class EmailTemplate {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "template_name", length = 255, nullable = false)
	private String templateName;

	@Column(name = "subject", length = 255)
	private String subject;

	@Column(name = "body", columnDefinition = "TEXT")
	private String body;

	@Column(name = "module", length = 100)
	private String module;

	@Column(name = "template_type", length = 50)
	private String templateType;

	@Column(name = "created_by", length = 100)
	private String createdBy;

	@Column(name = "modified_by", length = 100)
	private String modifiedBy;

	@Column(name = "is_favorite")
	private boolean isFavorite;

	@Column(name = "is_public")
	private boolean isPublic;

	@Column(name = "is_shared")
	private boolean isShared;

	@Column(name = "description", columnDefinition = "TEXT")
	private String description;

	@Column(name = "tags", length = 255)
	private String tags;

	@Column(name = "email_to", length = 500)
	private String emailTo;

	@Column(name = "email_cc", length = 500)
	private String emailCc;

	@Column(name = "email_bcc", length = 500)
	private String emailBcc;

	@Column(name = "attachments", columnDefinition = "TEXT")
	private String attachments;

	@Column(name = "whatsapp_media_url", length = 1000)
	private String whatsappMediaUrl;

	@Column(name = "whatsapp_buttons", length = 500)
	private String whatsappButtons;

	@Column(name = "marketing_text", columnDefinition = "TEXT")
	private String marketingText;

	@Column(name = "send_count")
	private int sendCount;

	@Column(name = "open_count")
	private int openCount;

	@Column(name = "reply_count")
	private int replyCount;

	@Column(name = "last_used")
	private LocalDateTime lastUsed;

	@Column(name = "account_id")
	private Long accountId;

	@Column(name = "format", length = 30)
	private String format; // HTML, PDF, XLSX, CSV, DOCX

	@Column(name = "version", length = 30)
	private String version;

	@Column(name = "status", length = 30)
	private String status; // ACTIVE, INACTIVE, ARCHIVED

	@Column(name = "category", length = 100)
	private String category;

	@Column(name = "compatible_entity", length = 100)
	private String compatibleEntity;

	@Column(name = "file_name", length = 255)
	private String fileName;

	@Column(name = "file_size", length = 50)
	private String fileSize;

	@Column(name = "file_path", length = 1000)
	private String filePath;

	@Column(name = "created_at")
	private LocalDateTime createdAt;

	@Column(name = "updated_at")
	private LocalDateTime updatedAt;

	@PrePersist
	public void prePersist() {
		if (this.createdAt == null)
			this.createdAt = LocalDateTime.now();
		this.updatedAt = LocalDateTime.now();
		if (this.templateType == null)
			this.templateType = "Email";
	}

	@PreUpdate
	public void preUpdate() {
		this.updatedAt = LocalDateTime.now();
	}
}