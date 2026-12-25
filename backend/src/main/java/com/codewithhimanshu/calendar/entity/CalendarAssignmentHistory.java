package com.codewithhimanshu.calendar.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.codewithhimanshu.demo.Entity.Extension;
import lombok.Data;
import lombok.EqualsAndHashCode;

import javax.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "rn_calendar_assignment_history", indexes = {
    @Index(name = "idx_cah_account", columnList = "account_id"),
    @Index(name = "idx_cah_entity", columnList = "entity_type, entity_id")
})
@Data
@EqualsAndHashCode(callSuper = false)
@JsonIgnoreProperties(ignoreUnknown = true)
public class CalendarAssignmentHistory extends Extension {
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "entity_type", nullable = false, length = 60)
    private String entityType; // COMPANY, LOCATION, ENGINEER, HOLIDAY, RULE

    @Column(name = "entity_id")
    private Long entityId;

    @Column(name = "entity_name", length = 200)
    private String entityName;

    @Column(name = "calendar_id")
    private Long calendarId;

    @Column(name = "calendar_name", length = 200)
    private String calendarName;

    @Column(name = "action_type", nullable = false, length = 60)
    private String actionType; // ASSIGNED, UPDATED, SUPERSEDED, CREATED, DELETED

    @Column(name = "effective_from")
    private LocalDate effectiveFrom;

    @Column(name = "effective_to")
    private LocalDate effectiveTo;

    @Column(name = "details", columnDefinition = "TEXT")
    private String details;

    @Column(name = "performed_by", length = 150)
    private String performedBy;

    @Column(name = "performed_at")
    private LocalDateTime performedAt = LocalDateTime.now();
}
