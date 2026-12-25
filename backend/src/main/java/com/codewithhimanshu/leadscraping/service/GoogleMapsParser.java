package com.codewithhimanshu.leadscraping.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public class GoogleMapsParser {

	public static class PlaceSummary {
		public String placeId;
		public String name;
		public String formattedAddress;
		public Double rating;
		public Integer userRatingsTotal;
		public Double latitude;
		public Double longitude;
		public List<String> types;
	}

	@SuppressWarnings("unchecked")
	public List<PlaceSummary> parseTextSearch(Map<String, Object> response) {
		List<PlaceSummary> results = new ArrayList<>();
		if (response == null) {
			return results;
		}
		Object rawResults = response.get("results");
		if (!(rawResults instanceof List)) {
			return results;
		}
		for (Object o : (List<Object>) rawResults) {
			if (!(o instanceof Map)) {
				continue;
			}
			Map<String, Object> place = (Map<String, Object>) o;
			PlaceSummary p = new PlaceSummary();
			p.placeId = (String) place.get("place_id");
			p.name = (String) place.get("name");
			p.formattedAddress = (String) place.get("formatted_address");
			p.rating = toDouble(place.get("rating"));
			p.userRatingsTotal = toInt(place.get("user_ratings_total"));
			p.types = (List<String>) place.get("types");

			Map<String, Object> geometry = (Map<String, Object>) place.get("geometry");
			if (geometry != null) {
				Map<String, Object> location = (Map<String, Object>) geometry.get("location");
				if (location != null) {
					p.latitude = toDouble(location.get("lat"));
					p.longitude = toDouble(location.get("lng"));
				}
			}
			if (p.placeId != null) {
				results.add(p);
			}
		}
		return results;
	}

	public String nextPageToken(Map<String, Object> response) {
		return response == null ? null : (String) response.get("next_page_token");
	}

	private Double toDouble(Object o) {
		return o instanceof Number ? ((Number) o).doubleValue() : null;
	}

	private Integer toInt(Object o) {
		return o instanceof Number ? ((Number) o).intValue() : null;
	}
}
