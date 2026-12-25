package com.codewithhimanshu.PriceList.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class PricingCalcRequest {
    private Long customerId;
    private Long dealerId;
    private String productCategory;
    private String region;
    private String originState;
    private LocalDate orderDate = LocalDate.now();
    private List<PricingCalcLine> lines;

    @Data
    public static class PricingCalcLine {
        private Long lineId;
        private Long productId;
        private String hsnCode;
        private BigDecimal quantity;
        private BigDecimal basePrice; 
    }
}
