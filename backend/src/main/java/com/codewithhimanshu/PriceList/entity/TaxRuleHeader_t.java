package com.codewithhimanshu.PriceList.entity;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import com.fasterxml.jackson.databind.annotation.JsonSerialize;
import com.fasterxml.jackson.datatype.jsr310.deser.LocalDateDeserializer;
import com.fasterxml.jackson.datatype.jsr310.ser.LocalDateSerializer;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "rn_tax_rule_header")
public class TaxRuleHeader_t {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonProperty("tax_rule_master_id")
    @Column(name = "tax_rule_master_id")
    private Long taxRuleMasterId;

    @JsonProperty("tax_rule_key")
    @Column(name = "tax_rule_key", length = 500)
    private String taxRuleKey; // e.g. STATE=MH|CATEGORY=ELECTRONICS

    @JsonProperty("code")
    @Column(name = "code", length = 100)
    private String code;

    @JsonProperty("priority")
    @Column(name = "priority")
    private Integer priority = 1;

    @JsonProperty("effective_from")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
    @JsonSerialize(using = LocalDateSerializer.class)
    @JsonDeserialize(using = LocalDateDeserializer.class)
    @Column(name = "effective_from", nullable = false)
    private LocalDate effectiveFrom;

    @JsonProperty("effective_to")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
    @JsonSerialize(using = LocalDateSerializer.class)
    @JsonDeserialize(using = LocalDateDeserializer.class)
    @Column(name = "effective_to")
    private LocalDate effectiveTo;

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
