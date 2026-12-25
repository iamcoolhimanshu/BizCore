package com.codewithhimanshu.demo.Entity;

import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "rn_stock_ledger")
public class StockLedger_t {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "org_id")
    private Long orgId;

    @Column(name = "item_id")
    private Long itemId;

    @Column(name = "item_name", length = 200)
    private String itemName;

    @Column(name = "batch_id", length = 100)
    private String batchId;

    // GRN, ISSUE, ADJUSTMENT, TRANSFER_IN, TRANSFER_OUT, SALE, RETURN
    @Column(name = "transaction_type", length = 50)
    private String transactionType;

    @Column(name = "qty_in")
    private Double qtyIn = 0.0;

    @Column(name = "qty_out")
    private Double qtyOut = 0.0;

    @Column(name = "balance_qty")
    private Double balanceQty;

    @Column(name = "reference_id", length = 100)
    private String referenceId;

    @Column(name = "remarks", length = 500)
    private String remarks;

    @Column(name = "account_id")
    private Long accountId;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}