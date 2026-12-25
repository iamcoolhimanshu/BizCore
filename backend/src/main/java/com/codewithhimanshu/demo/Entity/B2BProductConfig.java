package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "b2b_product_config")
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class B2BProductConfig extends Extension {
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "product_id", unique = true)
    private Integer productId;

    @Column(name = "business_segment")
    private String businessSegment;

    @Column(name = "industry_vertical")
    private String industryVertical;
    
    @Column(name = "deployment_type")
    private String deploymentType;

    @Column(name = "tenant_type")
    private String tenantType;

    @Column(name = "sla_tier")
    private String slaTier;

    @Column(name = "compliance_type")
    private String complianceType;

    @Column(name = "api_access")
    private Boolean apiAccess;

    @Column(name = "sso_enabled")
    private Boolean ssoEnabled;

    @Column(name = "white_label_enabled")
    private Boolean whiteLabelEnabled;

    @Column(name = "user_limit")
    private Integer userLimit;

    @Column(name = "custom_pricing")
    private Boolean customPricing;

    @Column(name = "procurement_required")
    private Boolean procurementRequired;

    private String status;

   
}