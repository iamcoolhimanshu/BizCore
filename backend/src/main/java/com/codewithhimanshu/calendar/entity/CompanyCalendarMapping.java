package com.codewithhimanshu.calendar.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.codewithhimanshu.demo.Entity.Extension;
import lombok.Data;
import lombok.EqualsAndHashCode;

import javax.persistence.*;

@Entity
@Table(name = "rn_company_calendar_mapping", indexes = {
    @Index(name = "idx_ccm_account", columnList = "account_id"),
    @Index(name = "idx_ccm_company", columnList = "company_id")
})
@Data
@EqualsAndHashCode(callSuper = false)
@JsonIgnoreProperties(ignoreUnknown = true)
public class CompanyCalendarMapping extends Extension {
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "company_id", nullable = false)
    private Integer companyId;

    @Column(name = "company_name", length = 200)
    private String companyName;

    @Column(name = "calendar_id")
    private Long calendarId;

    @Column(name = "calendar_name", length = 200)
    private String calendarName;

    @Column(name = "location_calendar_id")
    private Long locationCalendarId;

    @Column(name = "location_calendar_name", length = 200)
    private String locationCalendarName;

    @Column(name = "branch_or_region", length = 150)
    private String branchOrRegion;

    @Column(name = "applicability", length = 60)
    private String applicability = "COMPANY_WIDE"; // COMPANY_WIDE, BRANCH_SPECIFIC

    @Column(name = "resolved_timezone", length = 100)
    private String resolvedTimezone;

    @Column(name = "is_default")
    private Boolean isDefault = false;

    @Column(name = "status", length = 30)
    private String status = "ACTIVE";
}
