package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "subscription_plan")
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class SubscriptionPlan extends Extension {
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "product_id")
    private Integer productId;

    @Column(name = "plan_name")
    private String planName;

    @Column(name = "plan_code", unique = true)
    private String planCode;

    @Column(name = "billing_cycle")
    private String billingCycle;

    @Column(name = "base_price", precision = 18, scale = 2)
    private BigDecimal basePrice;

    private String currency;

    @Column(name = "trial_enabled")
    private Boolean trialEnabled;

    @Column(name = "trial_days")
    private Integer trialDays;

    @Column(name = "storage_limit_gb")
    private Integer storageLimitGb;

    @Column(name = "api_limit")
    private Integer apiLimit;

    @Column(name = "user_limit")
    private Integer userLimit;

    private String status;
}