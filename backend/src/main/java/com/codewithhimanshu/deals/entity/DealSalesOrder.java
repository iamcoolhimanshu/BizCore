package com.codewithhimanshu.deals.entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

/**
 * DealSalesOrder — already has currency + exchangeRate fields.
 * CHANGES: Added leadId (flow tracking) + currencySource + baseAmount
 */
@Entity
@Table(name = "deal_sales_order")
@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class DealSalesOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Integer dealId;

    // ── NEW: Flow source tracking ─────────────────────────────────────────────
    private Integer leadId;           // set when created via Lead→Deal flow
    private String currencySource;    // "DEFAULT" | "DEAL" | "OVERRIDE"
    private Double baseAmount;        // grandTotal in system base currency

    // ── Core ──────────────────────────────────────────────────────────────────
    private String subject;
    private String status;
    private String soCreationDate;
    private String dueDate;
    private String contactName;
    private String companyName;

    // ── Totals ────────────────────────────────────────────────────────────────
    private Double subTotal;
    private Double discount;
    private Double tax;
    private Double adjustment;
    private Double grandTotal;

    // ── JSON blobs ────────────────────────────────────────────────────────────
    @Column(columnDefinition = "TEXT")
    private String productsJson;

    @Column(columnDefinition = "TEXT")
    private String termsAndConditions;

    @Column(columnDefinition = "TEXT")
    private String description;

    // ── SO Info extras (currency already existed) ──────────────────────────────
    private String soOwner;
    private String quoteName;
    private String sapCustomerCode;
    private String currency;       // existing field — now synced with currencyCode
    private String exchangeRate;   // existing String field kept for compatibility

    private String campaign;
    private String partner;
    private String billTo;
    private String endCustomer;
    private String referralPartner;

    // ── Segments / Zone ───────────────────────────────────────────────────────
    private String segment1;
    private String segment2;
    private String zone;
    private String amcSimPlatformDate;

    // ── Terms ─────────────────────────────────────────────────────────────────
    private String paymentTerms;
    private String deliveryTerms;
    private String freightBy;
    private String scope;
    private String typeOfInvoicing;
    private String customerType;

    // ── Purchase Details ──────────────────────────────────────────────────────
    private String purchaseOrder;
    private String poDate;
    private String poCopy;
    private String newPoType;

    // ── Address ───────────────────────────────────────────────────────────────
    @Column(columnDefinition = "TEXT")
    private String sapBillingAddress;
    @Column(columnDefinition = "TEXT")
    private String sapShippingAddress;
    @Column(columnDefinition = "TEXT")
    private String billingAddress2;
    @Column(columnDefinition = "TEXT")
    private String shippingAddress2;

    // ── Commission / Implementation ───────────────────────────────────────────
    private String commissionPct;
    @Column(columnDefinition = "TEXT")
    private String commissionTerms;
    private String isImplementation;
    @Column(columnDefinition = "TEXT")
    private String implementationTerms;

    // ── Approval ──────────────────────────────────────────────────────────────
    @Column(columnDefinition = "TEXT")
    private String reasonForApproval;

    // ── SAP Post-Booking ──────────────────────────────────────────────────────
    private String sapSoNumber;
    @Column(columnDefinition = "TEXT")
    private String reasonForNotBooking;

    // ── Sequence / Audit ──────────────────────────────────────────────────────
    @Column(name = "sequence_no", length = 100)
    private String sequenceNo;

    // ── Sales Order Type & Work Order Integration ──────────────────────────────
    private String salesOrderType; // "Standard Sales Order", "Cash Sale", "Rush Order", "Free-of-Charge / Sample Order", "Returns (RE)"
    private String workOrderRef;   // e.g. WO-261017042008

    @Column(name = "service_engineer_id")
    private Long serviceEngineerId;

    @Column(name = "service_engineer_name", length = 150)
    private String serviceEngineerName;

    @Column(name = "franchise_id")
    private Long franchiseId;

    @Column(name = "franchise_name", length = 200)
    private String franchiseName;

    @Transient
    private String engineerCode;

    @Transient
    private String engineerType;

    @Transient
    private String workOrderCompletionDate;

    @Column(name = "price_list_id")
    private Long priceListId;

    @Column(name = "price_list_name")
    private String priceListName;

    @Column(name = "account_id")
    private Long accountId;

    // ── eCommerce Integration ─────────────────────────────
    @Column(name = "order_source", length = 50)
    private String orderSource; // "eCommerce", "Work Order", "Deal", "Manual"

    @Column(name = "external_order_id", length = 100)
    private String externalOrderId; // webshop_order.order_id e.g. ORD-xxx

    @Column(name = "external_order_ref", length = 100)
    private String externalOrderRef; // webshop_order.order_number e.g. WS-2026-xxx

    @Column(name = "seller_id")
    private Long sellerId;

    @Column(name = "seller_name", length = 200)
    private String sellerName;

    @Column(name = "fulfillment_status", length = 50)
    private String fulfillmentStatus; // ORDER_PLACED, CONFIRMED, STOCK_RESERVED, PROCESSING, PACKED, READY_FOR_PICKUP, SHIPMENT_CREATED, DELIVERY_ASSIGNED, PICKED_UP, IN_TRANSIT, OUT_FOR_DELIVERY, DELIVERED, CANCELLED, REJECTED

    @Column(name = "payment_method", length = 50)
    private String paymentMethod; // COD, PREPAID, UPI, CARD

    @Column(name = "payment_status", length = 50)
    private String paymentStatus; // PENDING, PAID, COLLECTED, REFUNDED

    @Column(name = "shipment_id")
    private Long shipmentId;

    @Column(name = "shipment_number", length = 100)
    private String shipmentNumber;

    @Column(name = "delivery_boy_id")
    private Long deliveryBoyId;

    @Column(name = "delivery_boy_name", length = 150)
    private String deliveryBoyName;

    @Column(name = "delivery_boy_phone", length = 30)
    private String deliveryBoyPhone;

    @Column(name = "delivery_assignment_id")
    private Long deliveryAssignmentId;

    @Column(name = "pickup_otp", length = 10)
    private String pickupOtp;

    @Column(name = "delivery_otp", length = 10)
    private String deliveryOtp;

    private LocalDateTime createdAt;

    private Long createdBy;
    private Long updatedBy;
    private LocalDateTime updatedAt;
}
