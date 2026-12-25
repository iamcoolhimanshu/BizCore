package com.codewithhimanshu.demo.Entity;

import lombok.Data;
import javax.persistence.*;
import java.util.Date;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Data
@Entity
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "rn_inv_putaway")
public class Putaway_t {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "account_id")
    private Long accountId;

    @Column(name = "putaway_no", length = 100)
    private String putawayNo;

    @Column(name = "putaway_date", length = 30)
    private String putawayDate;

    @Column(name = "receipt_no", length = 100)
    private String receiptNo;

    @Column(name = "warehouse_location", length = 200)
    private String warehouseLocation;

    @Column(name = "bin_location", length = 200)
    private String binLocation;

    @Column(name = "status", length = 30)
    private String status; // lookup: PUTAWAY_STATUS

    @Column(name = "handler", length = 200)
    private String handler;

    @Column(name = "notes", length = 1000)
    private String notes;

    @Column(name = "from_subinventory_id")
    private Integer fromSubinventoryId;

    @Column(name = "from_locator_id")
    private Integer fromLocatorId;

    @Column(name = "to_subinventory_id")
    private Integer toSubinventoryId;

    @Column(name = "to_locator_id")
    private Integer toLocatorId;

    @Column(name = "items_json", columnDefinition = "TEXT")
    private String itemsJson;

    @Column(name = "grn_id")
    private Long grnId;

    @Column(name = "label_printing_triggered")
    private Boolean labelPrintingTriggered = false;

    @Column(name = "printable_labels_json", columnDefinition = "TEXT")
    private String printableLabelsJson;

    @CreationTimestamp
    @Column(name = "CREATED_AT", nullable = false, updatable = false)
    private Date createdAt;

    @UpdateTimestamp
    @Column(name = "UPDATED_AT", nullable = false)
    private Date updatedAt;

    @Column(name = "CREATED_BY", updatable = false)
    private Long createdBy;

    @Column(name = "UPDATED_BY")
    private Long updatedBy;
}
