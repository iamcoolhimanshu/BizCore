package com.codewithhimanshu.ruleengine.entity;

import lombok.*;
import javax.persistence.*;

@Entity
@Table(name = "rule_master")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class RuleMaster {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "rule_name", unique = true, nullable = false, length = 100)
    private String ruleName;

    @Column(nullable = false, length = 20)
    private String entity;

    @Column(name = "sub_entity", nullable = false, length = 50)
    private String subEntity;

    @Column(nullable = false, length = 20)
    private String action;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;

    @Column(name = "workflow_id")
    private Long workflowId;

    @Column(name = "account_id")
    private Long accountId;
}
