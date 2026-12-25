package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "customer_subscription")
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class CustomerSubscription extends Extension {
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "customer_id")
    private Integer customerId;

    @Column(name = "plan_id")
    private Integer planId;

    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    private String status;

    // Auto / Manual
    @Column(name = "renewal_type")
    private String renewalType;

    @Column(precision = 18, scale = 2)
    private BigDecimal amount;

    private String currency;
}