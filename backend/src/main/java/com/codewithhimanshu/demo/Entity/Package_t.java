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
@Table(name = "rn_inv_package")
public class Package_t {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "account_id")
    private Long accountId;

    @Column(name = "package_slip_no", length = 100)
    private String packageSlipNo;

    @Column(name = "package_date", length = 30)
    private String packageDate;

    @Column(name = "customer_name", length = 200)
    private String customerName;

    @Column(name = "sales_order_no", length = 100)
    private String salesOrderNo;

    @Column(name = "length_val")
    private Double lengthVal;

    @Column(name = "width_val")
    private Double widthVal;

    @Column(name = "height_val")
    private Double heightVal;

    @Column(name = "dimension_unit", length = 30)
    private String dimensionUnit; // lookup: PKG_DIMENSION_UNIT

    @Column(name = "weight_val")
    private Double weightVal;

    @Column(name = "weight_unit", length = 30)
    private String weightUnit; // lookup: PKG_WEIGHT_UNIT

    @Column(name = "status", length = 30)
    private String status; // lookup: PKG_STATUS

    @Column(name = "internal_notes", length = 1000)
    private String internalNotes;

    @Column(name = "items_json", columnDefinition = "TEXT")
    private String itemsJson;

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
