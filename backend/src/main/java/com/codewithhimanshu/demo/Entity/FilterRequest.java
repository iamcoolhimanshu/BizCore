package com.codewithhimanshu.demo.Entity;

import lombok.*;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class FilterRequest {

    /** "AND" | "OR" — required for group nodes */
    private String condition;

    /** Child rules (group nodes) or null (leaf nodes) */
    private List<FilterRequest> rules;

    /* ── Leaf node fields ─────────────────────────────────────── */

    /** Entity field name (e.g. "status", "lead_owner", "amount") */
    private String field;

    private String operator;

    /** Primary comparison value (String; cast per field type) */
    private String value;

    /** Secondary value — used for "between" operator */
    private String value2;

    /** Convenience: is this a group node? */
    @com.fasterxml.jackson.annotation.JsonIgnore
    public boolean isGroup() {
        return rules != null && !rules.isEmpty();
    }
}