package com.codewithhimanshu.leadscraping.service;

import java.util.Map;

/**
 * Extracts business/contact fields (phone, website, address components, category, hours)
 * out of a Google Places "Place Details" JSON payload.
 */
public class GooglePlaceExtractor {

	public static class PlaceDetails {
		public String name;
		public String phone;
		public String website;
		public String mapUrl;
		public String category;
		public String city;
		public String state;
		public String country;
		public String openingHoursSummary;
	}

	@SuppressWarnings("unchecked")
	public PlaceDetails extract(Map<String, Object> detailsResponse) {
		PlaceDetails details = new PlaceDetails();
		if (detailsResponse == null) {
			return details;
		}
		Map<String, Object> result = (Map<String, Object>) detailsResponse.get("result");
		if (result == null) {
			return details;
		}
		details.name = (String) result.get("name");
		details.phone = firstNonNull((String) result.get("international_phone_number"),
				(String) result.get("formatted_phone_number"));
		details.website = (String) result.get("website");
		details.mapUrl = (String) result.get("url");

		Object types = result.get("types");
		if (types instanceof java.util.List && !((java.util.List<?>) types).isEmpty()) {
			details.category = String.valueOf(((java.util.List<?>) types).get(0)).replace('_', ' ');
		}

		Object components = result.get("address_components");
		if (components instanceof java.util.List) {
			for (Object c : (java.util.List<?>) components) {
				if (!(c instanceof Map)) {
					continue;
				}
				Map<String, Object> comp = (Map<String, Object>) c;
				java.util.List<String> compTypes = (java.util.List<String>) comp.get("types");
				String longName = (String) comp.get("long_name");
				if (compTypes == null) {
					continue;
				}
				if (compTypes.contains("locality")) {
					details.city = longName;
				} else if (compTypes.contains("administrative_area_level_1")) {
					details.state = longName;
				} else if (compTypes.contains("country")) {
					details.country = longName;
				}
			}
		}

		Map<String, Object> openingHours = (Map<String, Object>) result.get("opening_hours");
		if (openingHours != null && openingHours.get("weekday_text") instanceof java.util.List) {
			details.openingHoursSummary = String.join(" | ", (java.util.List<String>) openingHours.get("weekday_text"));
		}
		return details;
	}

	private String firstNonNull(String a, String b) {
		return (a != null && !a.isBlank()) ? a : b;
	}
}
