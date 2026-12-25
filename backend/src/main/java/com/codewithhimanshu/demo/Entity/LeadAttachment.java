package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "lead_attachment")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class LeadAttachment {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	private Integer leadId;
	private String fileName;
	private String fileOriginalName;
	private String fileType;
	private Long fileSize;
	private String filePath;
	private String uploadedBy;
	private LocalDateTime uploadedAt;
}