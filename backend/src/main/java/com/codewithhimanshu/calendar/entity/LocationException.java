package com.codewithhimanshu.calendar.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.codewithhimanshu.demo.Entity.Extension;
import lombok.Data;
import lombok.EqualsAndHashCode;

import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "rn_calendar_exceptions", indexes = {
    @Index(name = "idx_ce_account", columnList = "account_id"),
    @Index(name = "idx_ce_location", columnList = "location_id"),
    @Index(name = "idx_ce_status", columnList = "status")
})
@Data
@EqualsAndHashCode(callSuper = false)
@JsonIgnoreProperties(ignoreUnknown = true)
public class LocationException extends Extension {
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "exception_code", nullable = false, unique = true, length = 60)
    private String exceptionCode;

    @Column(name = "exception_name", nullable = false, length = 200)
    private String exceptionName;

    @Column(name = "exception_type", nullable = false, length = 60)
    private String exceptionType; // LOCAL_STRIKE, HEAVY_CROWD, ROAD_BLOCK, FLOOD, NATURAL_DISASTER, EMERGENCY_CLOSURE, PUBLIC_DISTURBANCE, OTHER

    @Column(name = "company_id")
    private Integer companyId;

    @Column(name = "company_name", length = 200)
    private String companyName;

    @Column(name = "location_id")
    private Long locationId;

    @Column(name = "location_name", length = 200)
    private String locationName;

    @Column(name = "affected_area", length = 500)
    private String affectedArea; // Comma-separated areas or service zones

    @Column(name = "start_date_time", nullable = false)
    private LocalDateTime startDateTime;

    @Column(name = "end_date_time", nullable = false)
    private LocalDateTime endDateTime;

    @Column(name = "impact_type", nullable = false, length = 50)
    private String impactType = "RESTRICTED"; // RESTRICTED, COMPLETELY_UNAVAILABLE, WARNING_ONLY

    @Column(name = "allocation_behaviour", nullable = false, length = 50)
    private String allocationBehaviour = "BLOCK_ALLOCATION"; // BLOCK_ALLOCATION, ALLOW_WITH_WARNING, REDUCE_ALLOCATION_PRIORITY

    @Column(name = "reason", columnDefinition = "TEXT")
    private String reason;

    @Column(name = "status", nullable = false, length = 30)
    private String status = "ACTIVE"; // ACTIVE, UPCOMING, EXPIRED, RESOLVED, CANCELLED

    @Column(name = "resolved_by", length = 150)
    private String resolvedBy;

    @Column(name = "resolved_at")
    private LocalDateTime resolvedAt;
}
