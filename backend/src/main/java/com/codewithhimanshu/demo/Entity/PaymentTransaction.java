package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "payment_transaction")
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class PaymentTransaction extends Extension {
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "subscription_id")
    private Integer subscriptionId;

    @Column(name = "transaction_date")
    private LocalDateTime transactionDate;

    @Column(precision = 18, scale = 2)
    private BigDecimal amount;

    private String currency;

    @Column(name = "payment_gateway")
    private String paymentGateway;

    @Column(name = "transaction_status")
    private String transactionStatus;

    @Column(name = "invoice_id")
    private Integer invoiceId;

    @PrePersist
    protected void onCreate() {
        if (transactionDate == null) transactionDate = LocalDateTime.now();
    }
}