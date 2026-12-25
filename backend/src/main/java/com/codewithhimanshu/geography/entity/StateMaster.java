package com.codewithhimanshu.geography.entity;

import lombok.Data;
import javax.persistence.*;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Data
@JsonIgnoreProperties(ignoreUnknown = true) 
@Entity
@Table(name = "state_master")
public class StateMaster {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "country_id", nullable = false)
    private Long countryId;

    @Column(name = "state_name", nullable = false, length = 200)
    private String stateName;

    @Column(name = "state_code", length = 10)
    private String stateCode;

    @Column(name = "is_active")
    private Boolean isActive = true;

    @Column(name = "org_id")
    private Long orgId;
}
