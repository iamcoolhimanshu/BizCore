package com.codewithhimanshu.leadscraping.service;

import java.util.Map;

/**
 * Extracts review/rating signal (used for lead quality scoring - a business with more
 * reviews and a higher rating is generally a more established, contactable lead).
 */
public class ReviewExtractor {

	public static class ReviewSummary {
		public Double rating;
		public Integer reviewCount;
	}

	public ReviewSummary extract(Map<String, Object> detailsResponse) {
		ReviewSummary summary = new ReviewSummary();
		if (detailsResponse == null) {
			return summary;
		}
		@SuppressWarnings("unchecked")
		Map<String, Object> result = (Map<String, Object>) detailsResponse.get("result");
		if (result == null) {
			return summary;
		}
		Object rating = result.get("rating");
		Object total = result.get("user_ratings_total");
		summary.rating = rating instanceof Number ? ((Number) rating).doubleValue() : null;
		summary.reviewCount = total instanceof Number ? ((Number) total).intValue() : null;
		return summary;
	}
}
