package com.codewithhimanshu.uploadmanagement.entity;

import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "rn_upload_management")
public class UploadManagement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "module_name", nullable = false, length = 50)
    private String moduleName; 
    
    @Column(name = "file_name", nullable = false, length = 255)
    private String fileName;

    @Column(name = "uploaded_by", length = 100)
    private String uploadedBy;

    @CreationTimestamp
    @Column(name = "uploaded_at", updatable = false)
    private LocalDateTime uploadedAt;

    @Column(name = "total_records")
    private Integer totalRecords = 0;

    @Column(name = "processed_records")
    private Integer processedRecords = 0;

    @Column(name = "success_records")
    private Integer successRecords = 0;

    @Column(name = "failed_records")
    private Integer failedRecords = 0;

    @Column(name = "status", length = 30)
    private String status = "Processing";

    @Column(name = "audit_log", columnDefinition = "TEXT")
    private String auditLog;

    @Column(name = "error_message", length = 1000)
    private String errorMessage;

    @Column(name = "file_path", length = 500)
    private String filePath;

    @Column(name = "processed_file_path", length = 500)
    private String processedFilePath;

    @Column(name = "account_id")
    private Long accountId;
}
