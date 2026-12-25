package com.codewithhimanshu.geography.entity;

import lombok.Data;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

/**
 * District / Province master.
 * Parent level: State  (Region has been removed from the hierarchy).
 * Hierarchy: Country → State → District → City
 */
@Data
@Entity
@Table(name = "district_master")
@JsonIgnoreProperties(ignoreUnknown = true)
public class DistrictMaster {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** FK to state_master.id */
    @Column(name = "state_id", nullable = false)
    private Long stateId;

    @Column(name = "district_name", nullable = false, length = 200)
    private String districtName;

    @Column(name = "is_active")
    private Boolean isActive = true;

    @Column(name = "org_id")
    private Long orgId;
}
