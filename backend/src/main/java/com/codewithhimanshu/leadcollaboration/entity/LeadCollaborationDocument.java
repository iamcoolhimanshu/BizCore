package com.codewithhimanshu.leadcollaboration.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "lead_collaboration_documents")
public class LeadCollaborationDocument {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "account_id")
	private Long accountId;

	@Column(name = "workspace_id", nullable = false)
	private Long workspaceId;

	@Column(name = "file_name", length = 255, nullable = false)
	private String fileName;

	@Lob
	@Column(name = "file_url", columnDefinition = "TEXT")
	private String fileUrl;

	@Column(name = "storage_file_name", length = 255)
	private String storageFileName;

	@Column(name = "file_type", length = 100)
	private String fileType;

	@Column(name = "file_size", length = 50)
	private String fileSize = "1.2 MB";

	@Column(name = "category", length = 100) // "Proposal", "Quotation", "Technical Presentation", "Product Catalogue", "Datasheet", "Technical Specification", "BOQ", "Compliance Document", "Case Study", "Drawing", "Commercial Document", "Other Attachment"
	private String category = "Proposal";

	@Column(name = "version", length = 30) // "v1.0", "v2.0"
	private String version = "v1.0";

	@Column(name = "visibility", length = 50) // "Internal Only", "Customer Visible", "Customer Visible After Approval", "Visible to Selected Customer Users"
	private String visibility = "Customer Visible";

	@Column(name = "validity_expiry_date")
	private LocalDate validityExpiryDate;

	@Column(name = "view_count")
	private Integer viewCount = 0;

	@Column(name = "download_count")
	private Integer downloadCount = 0;

	@Column(name = "last_accessed_at")
	private LocalDateTime lastAccessedAt;

	@Column(name = "uploaded_by_name", length = 150)
	private String uploadedByName;

	@Column(name = "created_by")
	private Long createdBy;

	@Column(name = "updated_by")
	private Long updatedBy;

	@Column(name = "created_at")
	private LocalDateTime createdAt = LocalDateTime.now();

	@Column(name = "updated_at")
	private LocalDateTime updatedAt = LocalDateTime.now();
}
