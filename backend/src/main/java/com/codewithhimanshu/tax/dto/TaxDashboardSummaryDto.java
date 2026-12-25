package com.codewithhimanshu.tax.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TaxDashboardSummaryDto {
    private long totalTaxCodes;
    private long activeTaxCodes;
    private long totalTaxTypes;
    private long totalTaxRules;
    private long activeTaxRules;
    private long totalTaxComponents;
    private long totalJurisdictions;
    private long totalExemptions;
    private long totalAccountingMappings;
    private List<Map<String, Object>> recentTaxCodes;
    private List<Map<String, Object>> recentCalculationSnapshots;
}
