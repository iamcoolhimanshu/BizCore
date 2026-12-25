package com.codewithhimanshu.deals.entity;

import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "deal_call")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DealCall {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Integer dealId;
    private String subject;
    private String callType;      // Inbound / Outbound
    private String callOwner;
    private String contactName;
    private String callDate;
    private String status;        // Planned / Held / Not Held
    private String callPurpose;
    private Integer durationMin;
    private Integer durationSec;

    @Column(columnDefinition = "TEXT")
    private String notes;

    private LocalDateTime createdAt;
}
