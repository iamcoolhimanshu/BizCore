package com.codewithhimanshu.demo.DTO;

import lombok.Data;
import java.util.List;

@Data
public class ProductEnrichmentDTO {
	private Integer productId;
	private String productName;
	private String aiDescription;
	private String aiSummary;
	private String seoSlug;
	private String seoTitle;
	private String seoMetaDescription;
	private List<String> aiTags;
	private List<String> aiKeywords;
	private CategorySuggestionDTO categorySuggestion;
	private List<String> variantAxes;
	private DuplicateCheckDTO duplicateCheck;
	private String enrichmentStatus;

	@Data
	public static class CategorySuggestionDTO {
		private String categoryName;
		private String subCategory;
		private String subSubCategory;
		private double confidence;
	}

	@Data
	public static class DuplicateCheckDTO {
		private boolean isDuplicate;
		private List<Integer> similarProductIds;
		private double similarityScore;
	}
}