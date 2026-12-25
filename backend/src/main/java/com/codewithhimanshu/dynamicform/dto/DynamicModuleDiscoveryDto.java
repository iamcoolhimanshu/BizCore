package com.codewithhimanshu.dynamicform.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DynamicModuleDiscoveryDto {
    private String moduleId;
    private String moduleName;
    private String category;
    private String icon;
    private List<FormScreenInfo> supportedForms;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class FormScreenInfo {
        private String formKey;
        private String formName;
        private String entityName;
        private String route;
    }
}
