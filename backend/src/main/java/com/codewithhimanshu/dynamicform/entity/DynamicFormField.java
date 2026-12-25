package com.codewithhimanshu.dynamicform.entity;

import lombok.*;

import javax.persistence.*;

@Entity
@Table(name = "dynamic_form_field", indexes = {
    @Index(name = "idx_dff_ext_id", columnList = "extension_id"),
    @Index(name = "idx_dff_sec_id", columnList = "section_id"),
    @Index(name = "idx_dff_key", columnList = "extension_id, field_key"),
    @Index(name = "idx_dff_account", columnList = "account_id")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DynamicFormField {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "extension_id", nullable = false)
    private Long extensionId;

    @Column(name = "section_id")
    private Long sectionId;

    @Column(name = "field_key", nullable = false, length = 80)
    private String fieldKey; // API Name, e.g. "annualTurnover"

    @Column(name = "field_label", nullable = false, length = 150)
    private String fieldLabel;

    @Column(name = "field_type", nullable = false, length = 40)
    private String fieldType; // TEXT, TEXTAREA, NUMBER, DECIMAL, CURRENCY, EMAIL, PHONE, URL, PASSWORD, DROPDOWN, MULTI_SELECT, RADIO, CHECKBOX, TOGGLE, DATE, TIME, DATETIME, DATE_RANGE, FILE_UPLOAD, IMAGE_UPLOAD, SIGNATURE, RICH_TEXT, PERCENTAGE, RATING, FORMULA, LOOKUP, DIVIDER, HEADING, DESCRIPTION

    @Column(name = "placeholder", length = 200)
    private String placeholder;

    @Column(name = "help_text", length = 300)
    private String helpText;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "default_value", columnDefinition = "TEXT")
    private String defaultValue;

    @Column(name = "field_order", nullable = false)
    @Builder.Default
    private Integer fieldOrder = 0;

    @Column(name = "field_width", length = 30)
    @Builder.Default
    private String fieldWidth = "50%"; // 25%, 33%, 50%, 66%, 75%, 100% or col-span-1, col-span-2

    @Column(name = "is_required", nullable = false)
    @Builder.Default
    private Boolean required = false;

    @Column(name = "is_unique", nullable = false)
    @Builder.Default
    private Boolean uniqueField = false;

    @Column(name = "is_read_only", nullable = false)
    @Builder.Default
    private Boolean readOnly = false;

    @Column(name = "is_disabled", nullable = false)
    @Builder.Default
    private Boolean disabled = false;

    @Column(name = "is_hidden", nullable = false)
    @Builder.Default
    private Boolean hidden = false;

    @Column(name = "min_length")
    private Integer minLength;

    @Column(name = "max_length")
    private Integer maxLength;

    @Column(name = "min_value")
    private Double minValue;

    @Column(name = "max_value")
    private Double maxValue;

    @Column(name = "regex_pattern", length = 300)
    private String regexPattern;

    @Column(name = "regex_message", length = 300)
    private String regexMessage;

    @Column(name = "formula_expression", length = 500)
    private String formulaExpression;

    @Column(name = "lookup_target", length = 100)
    private String lookupTarget; // Target entity or master for lookup

    @Column(name = "options_json", columnDefinition = "TEXT")
    private String optionsJson; // Serialized dropdown / radio options

    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private boolean active = true;

    @Column(name = "account_id", nullable = false)
    @Builder.Default
    private Long accountId = 1L;
}
