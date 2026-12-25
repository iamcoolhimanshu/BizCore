package com.codewithhimanshu.PriceList.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "rn_customer_tax_profile")
public class CustomerTaxProfile_t {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonProperty("customer_id")
    @Column(name = "customer_id", nullable = false)
    private Long customerId;

    @JsonProperty("gstin")
    @Column(name = "gstin", length = 20)
    private String gstin;

    @JsonProperty("state_code")
    @Column(name = "state_code", length = 10)
    private String stateCode;

    @JsonProperty("registration_type")
    @Column(name = "registration_type", length = 50)
    private String registrationType; // REGISTERED / UNREGISTERED / COMPOSITION / SEZ

    @JsonProperty("is_composition_scheme")
    @Column(name = "is_composition_scheme")
    private Boolean isCompositionScheme = false;

    @JsonProperty("pan_number")
    @Column(name = "pan_number", length = 20)
    private String panNumber;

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
