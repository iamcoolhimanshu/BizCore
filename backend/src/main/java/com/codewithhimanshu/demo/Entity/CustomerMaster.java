package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.time.LocalDateTime;

@Entity
@Table(name = "customer_master")
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class CustomerMaster extends Extension {
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    // B2B / B2C / Individual
    @Column(name = "customer_type")
    private String customerType;

    @Column(name = "company_name")
    private String companyName;

    @Column(name = "contact_name")
    private String contactName;

    @Column(unique = true)
    private String email;

    private String phone;
    private String timezone;

    // Legacy free-text country (kept for backward compat)
    private String country;

    private String status;

    // ── Billing Geography ─────────────────────────────────────────────────────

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

    @Column(name = "bill_route_id")
    private Long billRouteId;

    @Column(name = "bill_route_name", length = 200)
    private String billRouteName;

    @Column(name = "bill_street", length = 500)
    private String billStreet;

    @Column(name = "bill_postal_code", length = 20)
    private String billPostalCode;

    // ── Shipping Geography ────────────────────────────────────────────────────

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

    @Column(name = "ship_route_id")
    private Long shipRouteId;

    @Column(name = "ship_route_name", length = 200)
    private String shipRouteName;

    @Column(name = "ship_street", length = 500)
    private String shipStreet;

    @Column(name = "ship_postal_code", length = 20)
    private String shipPostalCode;

    /** When true, shipping address mirrors billing address */
    @Column(name = "same_as_billing")
    private Boolean sameAsBilling = false;
}