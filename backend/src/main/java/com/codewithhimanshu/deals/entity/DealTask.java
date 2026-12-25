package com.codewithhimanshu.deals.entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "deal_task")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DealTask {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Integer dealId;
    private String subject;
    private String dueDate;
    private String priority;    
    private String status;        
    private String taskOwner;

    @Column(columnDefinition = "TEXT")
    private String description;

    private Boolean reminder;

    private LocalDateTime createdAt;
}
