package com.codewithhimanshu.deals.entity;

import lombok.*;
import javax.persistence.*;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.time.LocalDateTime;

@Entity
@Table(name = "deal_invoice")
@JsonIgnoreProperties(ignoreUnknown = true)
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DealInvoice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Integer dealId;

    // ── Source tracking ───────────────────────────────────────────────────────
    private Integer leadId;   // populated in Lead→Deal→Invoice flow

    private String subject;
    private String invoiceStatus;   // Draft / Sent / Paid / Cancelled
    private String invoiceDate;
    private String dueDate;
    private String contactName;
    private String companyName;

    // ── Currency (MOD-005) ────────────────────────────────────────────────────
    private String currencyCode;       // e.g. "USD"
    private Double exchangeRate;       // locked at invoice creation time
    private String currencySource;     // "DEFAULT" | "DEAL" | "OVERRIDE"
    private Double baseAmount;         // grandTotal in system base currency

    // ── Totals ────────────────────────────────────────────────────────────────
    private Double subTotal;
    private Double discount;
    private Double tax;
    private Double grandTotal;

    @Column(columnDefinition = "TEXT")
    private String productsJson;

    @Column(columnDefinition = "TEXT")
    private String termsAndConditions;

    @Column(columnDefinition = "TEXT")
    private String description;

    // ── Sequence / audit ──────────────────────────────────────────────────────
    @Column(name = "sequence_no", length = 100)
    private String sequenceNo;

    private LocalDateTime createdAt;
}
