package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

/**
 * B2C Return/Exchange
 * CHANGES: Added currency fields + source tracking
 */
@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "return_exchange")
public class Return extends Extension {
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String return_ref;          // RET-XXXX
    private String customer_name;
    private String contact_id;          // FK to Contact
    private String bill_ref;            // Original bill/invoice reference
    private String return_type;         // Refund / Exchange
    private String reason;              // Size Issue / Defective / Wrong Product / etc.
    private String refund_mode;         // Original Payment / Wallet Credit / Exchange
    private String status;              // Open / Approved / Completed / Rejected
    private String sla_due;             // ISO datetime string
    private Double amount;
    private String agent_notes;

    // ── Currency (MOD-004/005) ────────────────────────────────────────────────
    private String currency_code;       // e.g. "USD"
    private Double exchange_rate;       // rate locked at return creation
    private String currency_source;     // "DEFAULT" | "INVOICE" | "OVERRIDE"
    private Double base_amount;         // amount in system base currency

    // ── Flow references (Part B) ──────────────────────────────────────────────
    private Integer lead_id;
    private Integer deal_id;
    private Long    invoice_id;
    private Long    sales_order_id;

    // ── Sequence ──────────────────────────────────────────────────────────────
    @Column(name = "sequence_no", length = 100)
    private String sequenceNo;
}
