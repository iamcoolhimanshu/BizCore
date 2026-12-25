package com.codewithhimanshu.geography.entity;

import lombok.Data;
import javax.persistence.*;

@Data
@Entity
@Table(name = "country_master")
public class CountryMaster {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "country_name", nullable = false, length = 200, unique = true)
    private String countryName;

    @Column(name = "country_code", length = 10)
    private String countryCode;

    @Column(name = "is_active")
    private Boolean isActive = true;

    @Column(name = "org_id")
    private Long orgId;
}
