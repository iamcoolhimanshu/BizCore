package com.codewithhimanshu.geography.entity;

import lombok.Data;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

/**
 * City master.
 * Hierarchy: Country → State → District → City
 */
@Data
@Entity
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "city_master")
public class CityMaster {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** FK to district_master.id */
    @Column(name = "district_id", nullable = false)
    private Long districtId;

    @Column(name = "city_name", nullable = false, length = 200)
    private String cityName;

    @Column(name = "postal_code", length = 20)
    private String postalCode;

    @Column(name = "is_active")
    private Boolean isActive = true;

    @Column(name = "org_id")
    private Long orgId;
}
