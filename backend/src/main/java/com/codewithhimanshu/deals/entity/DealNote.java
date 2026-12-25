package com.codewithhimanshu.deals.entity;

import com.fasterxml.jackson.annotation.JsonAlias;
import lombok.*;
import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "deal_note")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DealNote {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Integer dealId;

    @Column(columnDefinition = "TEXT")
    private String content;

    private String color;

    @JsonAlias({"created_by"})
    private String createdBy;

    private LocalDateTime createdAt;
}