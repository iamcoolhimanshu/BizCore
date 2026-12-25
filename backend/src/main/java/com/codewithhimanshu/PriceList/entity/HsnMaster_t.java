package com.codewithhimanshu.PriceList.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "rn_hsn_master")
public class HsnMaster_t {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonProperty("hsn_code")
    @Column(name = "hsn_code", nullable = false, length = 20)
    private String hsnCode;

    @JsonProperty("description")
    @Column(name = "description", length = 500)
    private String description;

    @JsonProperty("gst_rate")
    @Column(name = "gst_rate", precision = 12, scale = 4)
    private BigDecimal gstRate;

    @JsonProperty("cess_rate")
    @Column(name = "cess_rate", precision = 12, scale = 4)
    private BigDecimal cessRate;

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
