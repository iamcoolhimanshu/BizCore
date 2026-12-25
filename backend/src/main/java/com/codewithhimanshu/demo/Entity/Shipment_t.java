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
@Table(name = "rn_inv_shipment")
public class Shipment_t {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "account_id")
    private Long accountId;

    @Column(name = "shipment_no", length = 100)
    private String shipmentNo;

    @Column(name = "shipment_date", length = 30)
    private String shipmentDate;

    @Column(name = "customer_name", length = 200)
    private String customerName;

    @Column(name = "sales_order_no", length = 100)
    private String salesOrderNo;

    @Column(name = "carrier", length = 100)
    private String carrier; // lookup: SHIPMENT_CARRIER

    @Column(name = "tracking_number", length = 200)
    private String trackingNumber;

    @Column(name = "shipping_method", length = 100)
    private String shippingMethod; // lookup: SHIPMENT_METHOD

    @Column(name = "status", length = 30)
    private String status; // lookup: SHIPMENT_STATUS

    @Column(name = "delivery_date", length = 30)
    private String deliveryDate;

    @Column(name = "ship_from", length = 500)
    private String shipFrom;

    @Column(name = "ship_to", length = 500)
    private String shipTo;

    @Column(name = "notes", length = 1000)
    private String notes;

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
