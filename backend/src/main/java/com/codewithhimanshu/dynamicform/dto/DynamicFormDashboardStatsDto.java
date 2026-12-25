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
public class DynamicFormDashboardStatsDto {
    private long totalExtensions;
    private long publishedExtensions;
    private long draftExtensions;
    private long totalCustomFields;
    private long activeModules;
    private LocalDateTime recentlyUpdated;
}
