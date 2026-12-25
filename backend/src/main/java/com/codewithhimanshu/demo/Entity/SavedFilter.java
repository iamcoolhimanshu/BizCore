package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;

@Entity
@Table(name = "saved_filter")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class SavedFilter {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false, length = 20)
    private String module;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String criteria;

    private Long accountId;

    private Long userId;

    @Column(name = "is_default")
    private Boolean isDefault = false;
}