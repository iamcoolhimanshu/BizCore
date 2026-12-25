package com.codewithhimanshu.tax.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TaxComponentBreakdownDto {
    private String componentCode;  // CGST, SGST, UTGST, IGST, CESS, STATE_TAX, LOCAL_TAX
    private String componentName;
    private BigDecimal componentRate; // e.g. 9.00
    private BigDecimal componentAmount; // e.g. 900.00
    private String accountingNature;   // INPUT, OUTPUT, BOTH
    private boolean isRecoverable;
    private String coaAccountCode;
    private String coaAccountName;

    public boolean isRecoverable() {
        return isRecoverable;
    }

    public boolean getIsRecoverable() {
        return isRecoverable;
    }

    public void setRecoverable(boolean recoverable) {
        this.isRecoverable = recoverable;
    }

    public void setIsRecoverable(boolean isRecoverable) {
        this.isRecoverable = isRecoverable;
    }
}
