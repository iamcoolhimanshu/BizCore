package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "pos_transaction")
public class PosTransaction extends Extension {

    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    // ── Identification ────────────────────────────────────────────
    private String bill_ref;            // BILL-XXXX
    private String pos_terminal_id;     // TERM-01
    private String store_id;            // FK → Dealer/Store
    private String store_name;
    private String cashier_id;          // FK → User
    private String cashier_name;
    private String shift;               // Morning / Afternoon / Night

    // ── Customer ──────────────────────────────────────────────────
    private String customer_id;         // FK → Contact (nullable for walk-in)
    private String customer_name;
    private String customer_phone;
    private String loyalty_id;
    private String loyalty_tier;        // Gold / Silver / Bronze

    // ── Items ─────────────────────────────────────────────────────
    @Column(columnDefinition = "TEXT")
    private String items_json;          // [{sku,name,qty,unit_price,discount,line_total}]

    private Integer item_count;

    // ── Financials ────────────────────────────────────────────────
    private Double sub_total;
    private Double item_discount;       // Line-level discount total
    private Double bill_discount;       // Bill-level discount
    private Double tax_amount;
    private Double grand_total;
    private Double amount_tendered;     // Cash given by customer
    private Double change_returned;

    // ── Payment Split ─────────────────────────────────────────────
    @Column(columnDefinition = "TEXT")
    private String payment_split_json;  // {cash:x, card:x, wallet:x, upi:x}

    private String payment_status;      // Paid / Partial / Pending / Voided

    // ── Loyalty & Offers ──────────────────────────────────────────
    private String coupon_code;
    private Double coupon_discount;
    private Integer loyalty_points_earned;
    private Integer loyalty_points_redeemed;
    private Double loyalty_redemption_value;

    // ── Status & Type ─────────────────────────────────────────────
    private String transaction_type;    // Sale / Return / Exchange / Void
    private String status;             // Completed / Voided / Held
    private String linked_return_ref;  // If this is a return/exchange

    // ── Timestamps ────────────────────────────────────────────────
    private String billed_at;          // ISO datetime
    private String void_reason;

    @Column(columnDefinition = "TEXT")
    private String notes;
}