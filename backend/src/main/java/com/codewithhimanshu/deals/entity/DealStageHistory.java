package com.codewithhimanshu.deals.entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "deal_stage_history")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DealStageHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Integer dealId;
    private String fromStage;
    private String toStage;
    private String stageName;       // same as toStage, kept for display convenience
    private String moveType;        // FORWARD / REVERT
    private String modifiedBy;

    @Column(columnDefinition = "TEXT")
    private String stageDataJson;   // JSON of any required-field values captured at stage transition

    private LocalDateTime enteredAt;
    private LocalDateTime exitedAt; // null until the deal moves to next stage
}
