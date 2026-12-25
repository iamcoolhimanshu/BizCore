package com.codewithhimanshu.dynamicform.entity;

import lombok.*;

import javax.persistence.*;

@Entity
@Table(name = "dynamic_form_option", indexes = {
    @Index(name = "idx_dfo_field_id", columnList = "field_id"),
    @Index(name = "idx_dfo_account", columnList = "account_id")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DynamicFormOption {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "field_id", nullable = false)
    private Long fieldId;

    @Column(name = "option_label", nullable = false, length = 150)
    private String optionLabel;

    @Column(name = "option_value", nullable = false, length = 150)
    private String optionValue;

    @Column(name = "option_order", nullable = false)
    @Builder.Default
    private Integer optionOrder = 0;

    @Column(name = "is_default", nullable = false)
    @Builder.Default
    private Boolean defaultOption = false;

    @Column(name = "color_code", length = 30)
    private String colorCode;

    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private boolean active = true;

    @Column(name = "account_id", nullable = false)
    @Builder.Default
    private Long accountId = 1L;
}
