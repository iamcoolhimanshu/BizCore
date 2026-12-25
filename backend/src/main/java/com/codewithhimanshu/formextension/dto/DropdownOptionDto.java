package com.codewithhimanshu.formextension.dto;

import lombok.*;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class DropdownOptionDto {
    private Long id;
    private String optionValue;
    private String optionLabel;
    private Integer sortOrder;
}
