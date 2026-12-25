package com.codewithhimanshu.ruleengine.entity;

import lombok.*;
import javax.persistence.*;

@Entity
@Table(name = "workflow_master")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class WorkflowMaster {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String steps;

    @Column(name = "is_active")
    private Boolean isActive = true;

    @Column(name = "account_id")
    private Long accountId;
}
