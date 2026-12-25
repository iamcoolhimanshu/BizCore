package com.codewithhimanshu.formextension.dto;

import lombok.*;
import java.util.List;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class SectionDto {
    private Long id;
    private String sectionName;
    private String tabName;
    private Integer sortOrder;
    private Integer columns;
    private String iconName;
    private List<FieldDefinitionResponse> fields;
}
