package com.codewithhimanshu.dynamicform.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DynamicFormVersionDto {
    private Long id;
    private Long extensionId;
    private Integer versionNumber;
    private String status;
    private String schemaSnapshot;
    private String changeSummary;
    private Integer totalFields;
    private LocalDateTime publishedAt;
    private Long publishedBy;
    private String publishedByName;
}
