package com.codewithhimanshu.opportunity.entity;

import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "rn_opportunity_master")
public class OpportunityMaster {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Linked prospect
    @Column(name = "prospect_id")
    private Long prospectId;

    @Column(name = "opportunity_name", nullable = false, length = 300)
    private String opportunityName;

    @Column(name = "expected_revenue", precision = 15, scale = 2)
    private BigDecimal expectedRevenue;

    /**
     * Stage values:
     * PROSPECTING | QUALIFICATION | NEEDS_ANALYSIS |
     * PROPOSAL_SENT | NEGOTIATION | CLOSED_WON | CLOSED_LOST
     */
    @Column(name = "stage", length = 50)
    private String stage = "PROSPECTING";

    // 0–100
    @Column(name = "probability_percentage")
    private Integer probabilityPercentage;

    @Column(name = "expected_closure_date")
    private LocalDate expectedClosureDate;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "assigned_to")
    private Long assignedTo;

    @Column(name = "assigned_to_name", length = 200)
    private String assignedToName;

    @Column(name = "org_id")
    private Long orgId;

    @Column(name = "created_by")
    private Long createdBy;

    @Column(name = "updated_by")
    private Long updatedBy;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
