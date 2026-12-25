package com.codewithhimanshu.customer.entity;

import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "rn_prospect_customer")
public class ProspectCustomer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Auto-generated unique code e.g. CUST-0001
    @Column(name = "customer_id", unique = true, length = 50)
    private String customerId;

    @Column(name = "customer_code", length = 100)
    private String customerCode;

    // Legal / Registered business name
    @Column(name = "legal_name", nullable = false, length = 300)
    private String legalName;

    @Column(name = "gst_number", length = 20)
    private String gstNumber;

    @Column(name = "billing_address", columnDefinition = "TEXT")
    private String billingAddress;

    @Column(name = "shipping_address", columnDefinition = "TEXT")
    private String shippingAddress;

    // e.g. Net 30, Advance, COD
    @Column(name = "payment_terms", length = 100)
    private String paymentTerms;

    @Column(name = "credit_limit", precision = 15, scale = 2)
    private BigDecimal creditLimit;

    // ACTIVE / INACTIVE / BLOCKED / PROSPECT
    @Column(name = "customer_status", length = 30)
    private String customerStatus = "ACTIVE";

    // Contact info
    @Column(name = "contact_person", length = 200)
    private String contactPerson;

    @Column(name = "email", length = 200)
    private String email;

    @Column(name = "mobile_number", length = 20)
    private String mobileNumber;

    @Column(name = "org_id")
    private Long orgId;

    @Column(name = "created_by")
    private Long createdBy;

    @Column(name = "updated_by")
    private Long updatedBy;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Column(name = "bill_country_id")
    private Long billCountryId;

    @Column(name = "bill_country_name", length = 200)
    private String billCountryName;

    @Column(name = "bill_state_id")
    private Long billStateId;

    @Column(name = "bill_state_name", length = 200)
    private String billStateName;

    @Column(name = "bill_region_id")
    private Long billRegionId;

    @Column(name = "bill_region_name", length = 200)
    private String billRegionName;

    @Column(name = "bill_district_id")
    private Long billDistrictId;

    @Column(name = "bill_district_name", length = 200)
    private String billDistrictName;

    @Column(name = "bill_city_id")
    private Long billCityId;

    @Column(name = "bill_city_name", length = 200)
    private String billCityName;

    @Column(name = "bill_area_id")
    private Long billAreaId;

    @Column(name = "bill_area_name", length = 200)
    private String billAreaName;

    @Column(name = "bill_territory_id")
    private Long billTerritoryId;

    @Column(name = "bill_territory_name", length = 200)
    private String billTerritoryName;

    @Column(name = "bill_pincode", length = 20)
    private String billPincode;


    @Column(name = "ship_country_id")
    private Long shipCountryId;

    @Column(name = "ship_country_name", length = 200)
    private String shipCountryName;

    @Column(name = "ship_state_id")
    private Long shipStateId;

    @Column(name = "ship_state_name", length = 200)
    private String shipStateName;

    @Column(name = "ship_region_id")
    private Long shipRegionId;

    @Column(name = "ship_region_name", length = 200)
    private String shipRegionName;

    @Column(name = "ship_district_id")
    private Long shipDistrictId;

    @Column(name = "ship_district_name", length = 200)
    private String shipDistrictName;

    @Column(name = "ship_city_id")
    private Long shipCityId;

    @Column(name = "ship_city_name", length = 200)
    private String shipCityName;

    @Column(name = "ship_area_id")
    private Long shipAreaId;

    @Column(name = "ship_area_name", length = 200)
    private String shipAreaName;

    @Column(name = "ship_territory_id")
    private Long shipTerritoryId;

    @Column(name = "ship_territory_name", length = 200)
    private String shipTerritoryName;

    @Column(name = "ship_pincode", length = 20)
    private String shipPincode;
}
