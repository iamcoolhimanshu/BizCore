package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@Table(name = "marketing_crm_activity")
public class MarketingCrmActivity extends Extension {

	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	// ── Activity Identity ─────────────────────────────────────────
	private String activity_ref; // ACT-XXXX
	private String activity_type; // Campaign / Automation / Lead Score / Segment / Broadcast / A-B Test

	// ── Campaign Link ─────────────────────────────────────────────
	private String campaign_id; // FK → Campaign
	private String campaign_name;
	private String campaign_type; // SMS / Email / WhatsApp / Push / In-App

	// ── Target ────────────────────────────────────────────────────
	private String segment_name; // Audience segment
	private Integer target_count; // No. of recipients targeted
	private Integer reached_count; // Delivered
	private Integer opened_count;
	private Integer clicked_count;
	private Integer converted_count;
	private Integer unsubscribed_count;
	private Integer bounced_count;

	// ── Rates (computed, stored for quick display) ─────────────────
	private Double delivery_rate;
	private Double open_rate;
	private Double click_rate;
	private Double conversion_rate;

	// ── Lead Scoring ──────────────────────────────────────────────
	private String contact_id; // If activity is for one contact
	private String contact_name;
	private Integer lead_score_before;
	private Integer lead_score_after;
	private Integer score_delta;

	// ── Automation ────────────────────────────────────────────────
	private String trigger_event; // abandoned_cart / birthday / no_purchase_30d / store_visit
	private String automation_rule_id;
	private String automation_rule_name;
	private String action_taken; // WhatsApp sent / Coupon issued / Email sent

	// ── A/B Test ──────────────────────────────────────────────────
	private String ab_variant; // A / B / Control
	private String ab_winner; // Which variant won

	// ── Status & Timing ───────────────────────────────────────────
	private String status; // Scheduled / Running / Completed / Failed / Paused
	private String scheduled_at; // ISO datetime
	private String started_at;
	private String completed_at;
	private String priority; // High / Medium / Low

	// ── Budget ────────────────────────────────────────────────────
	private Double budget_allocated;
	private Double budget_spent;
	private Double revenue_attributed; // Revenue from conversions in this activity
	private Double roi; // (revenue_attributed - budget_spent) / budget_spent * 100

	// ── Notes ─────────────────────────────────────────────────────
	@Column(columnDefinition = "TEXT")
	private String notes;

	@Column(columnDefinition = "TEXT")
	private String tags_json; // ["retention","re-engagement","seasonal"]
}
