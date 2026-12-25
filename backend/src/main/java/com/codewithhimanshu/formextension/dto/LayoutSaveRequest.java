package com.codewithhimanshu.formextension.dto;

import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class LayoutSaveRequest {
    private String moduleName;
    private String sectionName;
    private String tabName;
    private Integer sortOrder;
    private Integer columns;
    private String iconName;
}
