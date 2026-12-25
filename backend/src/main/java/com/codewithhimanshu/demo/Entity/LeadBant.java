package com.codewithhimanshu.demo.Entity;
import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class LeadBant {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "lead_id")
    private Integer leadId;
    
    @Column(name = "bant_key")   
    private String bantKey; 

    // Budget fields
    private String budget_confirmed;
    private String budget_amount;
    private String budget_range;
    private String budget_source;
    @Column(columnDefinition = "TEXT")
    private String budget_notes;

    // Authority fields
    private String decision_maker;
    private String decision_maker_title;
    private String authority_level;
    private String authority_engaged;
    @Column(columnDefinition = "TEXT")
    private String authority_notes;

    // Need fields
    private String pain_point;
    private String need_urgency;
    private String need_fit;
    private String need_score;
    @Column(columnDefinition = "TEXT")
    private String need_notes;

    // Timeline fields
    private String expected_close;
    private String purchase_timeline;
    private String implementation_date;
    private String timeline_risk;
    @Column(columnDefinition = "TEXT")
    private String timeline_notes;
}