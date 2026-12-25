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
@Table(name = "rn_scheme_rate")
public class SchemeRate_t {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonProperty("scheme_id")
    @Column(name = "scheme_id", nullable = false)
    private Long schemeId;

    @JsonProperty("slab_from")
    @Column(name = "slab_from", precision = 15, scale = 3, nullable = false)
    private BigDecimal slabFrom = BigDecimal.ZERO;

    @JsonProperty("slab_to")
    @Column(name = "slab_to", precision = 15, scale = 3)
    private BigDecimal slabTo;

    @JsonProperty("slab_basis")
    @Column(name = "slab_basis", length = 20)
    private String slabBasis = "QUANTITY"; // QUANTITY, VALUE

    @JsonProperty("discount_type")
    @Column(name = "discount_type", length = 20)
    private String discountType = "PERCENTAGE"; // PERCENTAGE, FIXED_AMOUNT

    @JsonProperty("discount_value")
    @Column(name = "discount_value", precision = 15, scale = 4, nullable = false)
    private BigDecimal discountValue = BigDecimal.ZERO;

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
