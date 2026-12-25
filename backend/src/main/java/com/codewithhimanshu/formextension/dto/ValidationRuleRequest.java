package com.codewithhimanshu.formextension.dto;

import lombok.*;
import java.util.List;

/**
 * Single validation rule (attached to a field during create/update).
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ValidationRuleRequest {
    private String validationType;   // REQUIRED, MIN_LENGTH, MAX_LENGTH, REGEX, etc.
    private String validationValue;  // "3", "255", "^[A-Za-z0-9]+$", etc.
    private String errorMessage;
}
