package com.codewithhimanshu.demo.Entity;

import lombok.*;
import javax.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "product_ai_enrichment", uniqueConstraints = @UniqueConstraint(columnNames = { "product_id",
		"account_id" }))
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class ProductAiEnrichment extends Extension {
	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Column(name = "product_id", nullable = false)
	private Integer productId;

	@Column(name = "ai_description", columnDefinition = "TEXT")
	private String aiDescription;

	@Column(name = "ai_summary", columnDefinition = "TEXT")
	private String aiSummary;

	@Column(name = "seo_slug", length = 500)
	private String seoSlug;

	@Column(name = "seo_title", length = 500)
	private String seoTitle;

	@Column(name = "seo_meta_description", columnDefinition = "TEXT")
	private String seoMetaDescription;

	@Column(name = "ai_tags", columnDefinition = "TEXT")
	private String aiTags;

	@Column(name = "ai_keywords", columnDefinition = "TEXT")
	private String aiKeywords;

	@Column(name = "ai_category_suggestion", columnDefinition = "TEXT")
	private String aiCategorySuggestion;

	@Column(name = "ai_variant_axes", columnDefinition = "TEXT")
	private String aiVariantAxes;

	@Column(name = "ai_duplicate_check", columnDefinition = "TEXT")
	private String aiDuplicateCheck;

	@Column(name = "enrichment_status", length = 20)
	private String enrichmentStatus = "PENDING";

	@Column(name = "ai_model_used", length = 100)
	private String aiModelUsed;

	@Column(name = "raw_ai_response", columnDefinition = "TEXT")
	private String rawAiResponse;
}