package com.codewithhimanshu.customer.entity;

import com.codewithhimanshu.WhoCollumn.Who_collumn;
import lombok.Data;
import lombok.EqualsAndHashCode;

import javax.persistence.*;
import java.math.BigDecimal;

@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "rn_customers")
public class Customer extends Who_collumn {

    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // ─── Basic Information ──────────────────────────────────────────
    @Column(name = "customer_id", unique = true, length = 50)
    private String customerId; // Auto-generated e.g. CUST-0001

    @Column(name = "customer_code", length = 100)
    private String customerCode;

    @Column(name = "customer_type", length = 50)
    private String customerType = "Business"; // Individual / Business

    @Column(name = "customer_name", nullable = false, length = 300)
    private String customerName;

    @Column(name = "company_name", length = 300)
    private String companyName;

    @Column(name = "customer_status", length = 30)
    private String customerStatus = "Active"; // Active / Inactive / Blocked

    @Column(name = "customer_source", length = 100)
    private String customerSource = "Manual"; // Lead Conversion / Manual / Referral / Website / Other

    // ─── Contact Information ────────────────────────────────────────
    @Column(name = "contact_person", length = 200)
    private String contactPerson;

    @Column(name = "spoc_name", length = 200)
    private String spocName;

    @Column(name = "first_name", length = 150)
    private String firstName;

    @Column(name = "last_name", length = 150)
    private String lastName;

    @Column(name = "site_name", length = 300)
    private String siteName;

    @Column(name = "email", length = 200)
    private String email;

    @Column(name = "phone", length = 30)
    private String phone;

    @Column(name = "whatsapp_phone", length = 30)
    private String whatsappPhone;

    @Column(name = "alternate_phone", length = 30)
    private String alternatePhone;

    @Column(name = "alt_spoc_name", length = 200)
    private String altSpocName;

    @Column(name = "alt_email", length = 200)
    private String altEmail;

    @Column(name = "site_address", columnDefinition = "TEXT")
    private String siteAddress;

    @Column(name = "pin_location", length = 300)
    private String pinLocation;

    @Column(name = "latitude")
    private Double latitude;

    @Column(name = "longitude")
    private Double longitude;

    @Column(name = "bill_to_site_address")
    private Boolean billToSiteAddress = true;

    @Column(name = "website", length = 300)
    private String website;

    // ─── Address Information (Billing) ──────────────────────────────
    @Column(name = "billing_address", columnDefinition = "TEXT")
    private String billingAddress;

    @Column(name = "billing_city", length = 150)
    private String billingCity;

    @Column(name = "billing_state", length = 150)
    private String billingState;

    @Column(name = "billing_country", length = 150)
    private String billingCountry;

    @Column(name = "billing_zip", length = 30)
    private String billingZip;

    // ─── Address Information (Shipping) ─────────────────────────────
    @Column(name = "shipping_address", columnDefinition = "TEXT")
    private String shippingAddress;

    @Column(name = "shipping_city", length = 150)
    private String shippingCity;

    @Column(name = "shipping_state", length = 150)
    private String shippingState;

    @Column(name = "shipping_country", length = 150)
    private String shippingCountry;

    @Column(name = "shipping_zip", length = 30)
    private String shippingZip;

    @Column(name = "same_as_billing")
    private Boolean sameAsBilling = false;

    // ─── Business Information ───────────────────────────────────────
    @Column(name = "industry", length = 150)
    private String industry;

    @Column(name = "gst_number", length = 50)
    private String gstNumber;

    @Column(name = "pan_number", length = 50)
    private String panNumber;

    @Column(name = "registration_number", length = 100)
    private String registrationNumber;

    @Column(name = "customer_category", length = 100)
    private String customerCategory; // e.g. Enterprise, SME, Retail, VIP

    @Column(name = "customer_segment", length = 100)
    private String customerSegment; // e.g. Tier 1, Tier 2, High Value

    // ─── CRM Ownership ──────────────────────────────────────────────
    @Column(name = "account_owner", length = 150)
    private String accountOwner;

    @Column(name = "assigned_team", length = 150)
    private String assignedTeam;

    @Column(name = "territory", length = 150)
    private String territory;

    // ─── Financial & Credit Risk Information ────────────────────────
    @Column(name = "risk_category", length = 50)
    private String riskCategory = "LOW"; // LOW, MEDIUM, HIGH, CRITICAL

    @Column(name = "place_of_supply", length = 100)
    private String placeOfSupply = "INTRA_STATE"; // INTRA_STATE, INTER_STATE, EXPORT_SEZ

    @Transient
    private BigDecimal creditExposure = BigDecimal.ZERO;

    @Column(name = "payment_terms", length = 100)
    private String paymentTerms = "Net 30"; // Net 15, Net 30, Net 60, Advance, COD, Due on Receipt

    @Column(name = "credit_limit", precision = 19, scale = 2)
    private BigDecimal creditLimit = BigDecimal.ZERO;

    @Column(name = "credit_days")
    private Integer creditDays = 30;

    @Column(name = "manual_hold")
    private Boolean manualHold = false;

    @Column(name = "manual_hold_reason", length = 1000)
    private String manualHoldReason;

    @Column(name = "hold_placed_by", length = 100)
    private String holdPlacedBy;

    @Column(name = "hold_placed_at")
    private java.time.LocalDateTime holdPlacedAt;

    @Column(name = "released_by", length = 100)
    private String releasedBy;

    @Column(name = "released_at")
    private java.time.LocalDateTime releasedAt;

    @Column(name = "release_reason", length = 1000)
    private String releaseReason;

    @Column(name = "credit_hold_status", length = 30)
    private String creditHoldStatus = "AVAILABLE"; // AVAILABLE, HOLD, BLOCKED

    @Column(name = "currency", length = 10)
    private String currency = "INR";

    @Column(name = "tax_category", length = 100)
    private String taxCategory;

    @Column(name = "price_list", length = 150)
    private String priceList;

    @Column(name = "price_list_id")
    private Long priceListId;

    // ─── Part-2: Enterprise Financial & Org Master (SAP/ERP Architecture) ─────
    @Column(name = "search_term", length = 150)
    private String searchTerm; // Gap #12: Search abbreviation / Alias

    @Column(name = "language", length = 50)
    private String language = "English"; // Gap #20: Preferred language

    @Column(name = "head_office_id")
    private Long headOfficeId; // Gap #43: Parent Corporate Head-Office ID

    @Column(name = "head_office_name", length = 250)
    private String headOfficeName; // Gap #43: Parent Head-Office Name

    @Column(name = "is_branch_account")
    private Boolean isBranchAccount = false; // Gap #43: Branch / Subsidiary Indicator

    @Column(name = "reconciliation_account", length = 100)
    private String reconciliationAccount = "1200-AR-CONTROL"; // Gap #42, #55: GL Subledger Recon Account

    @Column(name = "tolerance_group", length = 50)
    private String toleranceGroup = "STANDARD"; // Gap #64: Payment clearing tolerance group

    @Column(name = "exchange_rate_diff_key", length = 50)
    private String exchangeRateDiffKey = "DEFAULT"; // Gap #57: Forex gain/loss diff key

    @Column(name = "inflation_key", length = 50)
    private String inflationKey; // Gap #63: Inflation revaluation key

    @Column(name = "external_system_account", length = 100)
    private String externalSystemAccount; // Gap #62: External ERP / Legacy ID

    @Column(name = "joint_venture_code", length = 100)
    private String jointVentureCode; // Gap #70: Joint Venture Equity Code

    // ─── Service Automation & Invoicing ─────────────────────────────
    @Column(name = "auto_send_invoice")
    private Boolean autoSendInvoice = false;

    // ─── Additional Information ─────────────────────────────────────
    @Column(name = "tags", length = 500)
    private String tags;

    @Column(name = "notes", columnDefinition = "TEXT")
    private String notes;

    @Column(name = "photo_url", length = 500)
    private String photoUrl;

    @Column(name = "lead_id")
    private Long leadId; // ID of the lead if converted from a Lead
}
