package com.codewithhimanshu.calendar.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.codewithhimanshu.demo.Entity.Extension;
import lombok.Data;
import lombok.EqualsAndHashCode;

import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "rn_engineer_exceptions", indexes = {
    @Index(name = "idx_ee_account", columnList = "account_id"),
    @Index(name = "idx_ee_engineer", columnList = "engineer_id"),
    @Index(name = "idx_ee_status", columnList = "status")
})
@Data
@EqualsAndHashCode(callSuper = false)
@JsonIgnoreProperties(ignoreUnknown = true)
public class EngineerException extends Extension {
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "exception_code", nullable = false, unique = true, length = 60)
    private String exceptionCode;

    @Column(name = "exception_name", nullable = false, length = 200)
    private String exceptionName;

    @Column(name = "exception_type", nullable = false, length = 60)
    private String exceptionType; // LEAVE, SICK_LEAVE, EMERGENCY_LEAVE, PERSONAL_UNAVAILABILITY, TRAINING, SUSPENSION, OTHER

    @Column(name = "company_id")
    private Integer companyId;

    @Column(name = "company_name", length = 200)
    private String companyName;

    @Column(name = "engineer_id", nullable = false)
    private Long engineerId;

    @Column(name = "engineer_code", length = 60)
    private String engineerCode;

    @Column(name = "engineer_name", length = 200)
    private String engineerName;

    @Column(name = "start_date_time", nullable = false)
    private LocalDateTime startDateTime;

    @Column(name = "end_date_time", nullable = false)
    private LocalDateTime endDateTime;

    @Column(name = "availability_status", nullable = false, length = 30)
    private String availabilityStatus = "UNAVAILABLE"; // AVAILABLE, RESTRICTED, UNAVAILABLE

    @Column(name = "reason", columnDefinition = "TEXT")
    private String reason;

    @Column(name = "source", nullable = false, length = 40)
    private String source = "MANUAL"; // MANUAL, LEAVE_MANAGEMENT, ATTENDANCE

    @Column(name = "reference_record_id")
    private Long referenceRecordId;

    @Column(name = "reference_record_code", length = 100)
    private String referenceRecordCode;

    @Column(name = "status", nullable = false, length = 30)
    private String status = "ACTIVE"; // ACTIVE, UPCOMING, EXPIRED, RESOLVED, CANCELLED
}
