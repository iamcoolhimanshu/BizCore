package com.codewithhimanshu.businessunit.entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.codewithhimanshu.demo.Entity.Extension;

@Entity
@Table(name = "business_unit")
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class BusinessUnit extends Extension {
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    // Basic Information
    @Column(name = "bu_name", nullable = false)
    private String buName;

    @Column(name = "bu_code", unique = true)
    private String buCode;

    @Column(name = "parent_bu")
    private String parentBu;

    @Column(name = "bu_type")
    private String buType;

    @Column(name = "status")
    private String status;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    // Organizational Information
    @Column(name = "division")
    private String division;

    @Column(name = "department")
    private String department;

    @Column(name = "region")
    private String region;

    @Column(name = "branch")
    private String branch;

    @Column(name = "cost_center")
    private String costCenter;

    @Column(name = "manager_name")
    private String managerName;

    // Contact Information
    @Column(name = "email")
    private String email;

    @Column(name = "phone")
    private String phone;

    @Column(name = "website")
    private String website;

    // Address Information
    @Column(name = "address_line1")
    private String addressLine1;

    @Column(name = "address_line2")
    private String addressLine2;

    @Column(name = "city")
    private String city;

    @Column(name = "state")
    private String state;

    @Column(name = "country")
    private String country;

    @Column(name = "postal_code")
    private String postalCode;

    // Control Fields
    @Column(name = "effective_from")
    private String effectiveFrom;

    @Column(name = "effective_to")
    private String effectiveTo;

    @Column(name = "currency")
    private String currency;

    @Column(name = "time_zone")
    private String timeZone;

    @Column(name = "default_security_role")
    private String defaultSecurityRole;

    @Column(name = "team_link")
    private String teamLink;

    @Column(name = "access_scope")
    private String accessScope;

    @Column(name = "approval_manager")
    private String approvalManager;
}
