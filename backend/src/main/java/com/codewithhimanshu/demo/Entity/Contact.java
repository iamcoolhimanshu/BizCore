package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class Contact extends Extension {
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String products;
    private String email;
    private String description;
    private String mailing_city;
    private String mailing_zip;
    private String mailing_state;
    private String title;
    private String mailing_street;
    private String hoke_phone;
    private String first_name;
    private String contact_owner;
    private String last_name;
    private String phone;
    private String lead_source;
    private String mailing_country;
    private String company_name;
    private String email_opt_out;
    private String mobile_;

    @com.fasterxml.jackson.annotation.JsonProperty("Secondary_number")
    public void setSecondary_number(String val) { this.hoke_phone = val; }

    // ── B2C Fields ──────────────────────────────────────────────────────────
    private String customer_type;
    private String primary_identifier;
    private String dob;
    private String anniversary;
    private String gender;
    private String preferred_store;
    private String preferred_channel;
    private String household_id;
    private String family_role;
    private String consent_email;
    private String consent_sms;
    private String consent_whatsapp;
    private String loyalty_id;
    private String loyalty_tier;
    private String customer_state;

    // ── Contact Management Type Fields ──────────────────────────────────────
    /**
     * FK → contact_management_type_master.management_type_id
     * 1 = Self Managed | 2 = Company Managed | 3 = Platform Managed
     */
    @Column(name = "management_type_id")
    private Integer management_type_id;

    /**
     * Populated automatically when management_type_id = 2 (Company Managed)
     */
    @Column(name = "company_id")
    private Integer company_id;

    /**
     * pending | verified | under_review | suspended
     * Primarily used when management_type_id = 3 (Platform Managed)
     */
    @Column(name = "verification_status", length = 50)
    private String verification_status;

    /**
     * FK → app_user (who last managed / owns this contact)
     */
    @Column(name = "managed_by")
    private Integer managed_by;

    // ── Company Managed conditional fields ──────────────────────────────────
    @Column(name = "department", length = 100)
    private String department;

    @Column(name = "employee_role", length = 100)
    private String employee_role;

    @Column(name = "reporting_manager", length = 150)
    private String reporting_manager;

    // ── Platform Managed conditional fields ─────────────────────────────────
    @Column(name = "compliance_status", length = 50)
    private String compliance_status;   // pending | approved | rejected

    @Column(name = "fraud_check_status", length = 50)
    private String fraud_check_status;  // pending | cleared | flagged

    @Column(name = "verified_badge", nullable = false)
    private Boolean verified_badge = false;

    // ── Audit: management-type change history ────────────────────────────────
    @Column(name = "prev_management_type_id")
    private Integer prev_management_type_id;

    @Column(name = "management_type_changed_by")
    private Integer management_type_changed_by;

    @Column(name = "management_type_changed_at")
    private LocalDateTime management_type_changed_at;
}