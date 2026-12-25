package com.codewithhimanshu.PriceList.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "rn_pricing_condition_master")
public class PricingConditionMaster_t {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonProperty("condition_type")
    @Column(name = "condition_type", nullable = false, length = 50, unique = true)
    private String conditionType;

    @Column(name = "description", length = 500)
    private String description;

    @JsonProperty("condition_class")
    @Column(name = "condition_class", length = 20)
    private String conditionClass = "DISCOUNT"; // PRICE, DISCOUNT, SURCHARGE, FREIGHT, TAX, FREE_GOOD

    @JsonProperty("calculation_type")
    @Column(name = "calculation_type", length = 20)
    private String calculationType = "PERCENTAGE"; // PERCENTAGE, FIXED_AMOUNT, PER_UNIT, FORMULA

    @JsonProperty("is_mandatory")
    @Column(name = "is_mandatory")
    private Boolean isMandatory = false;

    @JsonProperty("is_manual")
    @Column(name = "is_manual")
    private Boolean isManual = false;

    @JsonProperty("access_sequence_id")
    @Column(name = "access_sequence_id")
    private Long accessSequenceId;

    @JsonProperty("step_sequence")
    @Column(name = "step_sequence")
    private Integer stepSequence = 10;

    @JsonProperty("is_active")
    @Column(name = "is_active")
    private Boolean isActive = true;

    @JsonProperty("account_id")
    @Column(name = "account_id")
    private Long accountId;

    @JsonProperty("created_at")
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @JsonProperty("updated_at")
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
