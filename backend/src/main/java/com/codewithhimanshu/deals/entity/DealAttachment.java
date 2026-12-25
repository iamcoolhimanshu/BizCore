package com.codewithhimanshu.deals.entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "deal_attachment")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DealAttachment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Integer dealId;
    private String fileName;          // stored (sanitised) name
    private String fileOriginalName;  // original upload name
    private String fileType;          // MIME type
    private Long fileSize;            // bytes
    private String filePath;          // absolute server path
    private String uploadedBy;
    private LocalDateTime uploadedAt;
}
