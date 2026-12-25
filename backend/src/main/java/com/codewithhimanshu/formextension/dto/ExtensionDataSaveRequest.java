package com.codewithhimanshu.formextension.dto;

import lombok.*;
import java.util.Map;

/**
 * Payload for saving dynamic field values for a record.
 * fieldValues: { "budget_range": "500000", "deal_type": "Direct" }
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExtensionDataSaveRequest {
    private String moduleName;
    private Long recordId;
    /** Map of fieldKey → fieldValue (all as String) */
    private Map<String, String> fieldValues;
}
