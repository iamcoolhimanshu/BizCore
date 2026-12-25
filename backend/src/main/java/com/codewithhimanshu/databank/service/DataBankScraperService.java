package com.codewithhimanshu.databank.service;

import com.codewithhimanshu.databank.entity.DataBankDocument;
import com.codewithhimanshu.leadscraping.service.GoogleMapsParser;
import com.codewithhimanshu.leadscraping.service.GooglePlaceExtractor;
import com.codewithhimanshu.leadscraping.service.ReviewExtractor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import com.codewithhimanshu.users.entity1.AppUser;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class DataBankScraperService {

	@Value("${google.places.api.key:}")
	private String apiKey;

	@Autowired
	private AppUserServiceImpl userService;

	private final RestTemplate restTemplate = new RestTemplate();
	private final GoogleMapsParser parser = new GoogleMapsParser();
	private final GooglePlaceExtractor placeExtractor = new GooglePlaceExtractor();
	private final ReviewExtractor reviewExtractor = new ReviewExtractor();

	private static final String TEXT_SEARCH_URL = "https://maps.googleapis.com/maps/api/place/textsearch/json";
	private static final String DETAILS_URL = "https://maps.googleapis.com/maps/api/place/details/json";

	private String resolveApiKey() {
		try {
			AppUser user = userService.getLoggedInUser();
			if (user != null && user.getGooglePlacesApiKey() != null && !user.getGooglePlacesApiKey().isBlank()) {
				return user.getGooglePlacesApiKey();
			}
		} catch (Exception ignored) {
		}
		return apiKey;
	}

	public boolean isConfigured() {
		String resolvedKey = resolveApiKey();
		return resolvedKey != null && !resolvedKey.isBlank();
	}

	public List<DataBankDocument> searchCompanies(String keyword, String category, String city, String state,
			String country, int wanted) {

		if (!isConfigured()) {
			throw new IllegalStateException("google.places.api.key is not configured");
		}

		String query = buildQuery(keyword, category, city, state, country);
		List<GoogleMapsParser.PlaceSummary> collected = new ArrayList<>();
		String pageToken = null;
		int guardLoops = 0;
		do {
			Map<String, Object> response = textSearch(query, pageToken);
			assertOkStatus(response);
			collected.addAll(parser.parseTextSearch(response));
			pageToken = parser.nextPageToken(response);
			guardLoops++;
		} while (pageToken != null && collected.size() < wanted && guardLoops < 3);

		List<DataBankDocument> docs = new ArrayList<>();
		for (GoogleMapsParser.PlaceSummary summary : collected) {
			if (docs.size() >= wanted) {
				break;
			}
			DataBankDocument doc = new DataBankDocument();
			doc.setCompanyName(summary.name);
			doc.setAddress(summary.formattedAddress);
			doc.setCity(city);
			doc.setDetailUrl(summary.placeId);
			doc.setScraped(false);
			docs.add(doc);
		}
		return docs;
	}

	private void assertOkStatus(Map<String, Object> response) {
		if (response == null) {
			throw new IllegalStateException("Google Places API returned no response");
		}
		String status = (String) response.get("status");
		if (status == null || "OK".equals(status) || "ZERO_RESULTS".equals(status)) {
			return;
		}
		String errorMessage = (String) response.get("error_message");
		String hint;
		if ("REQUEST_DENIED".equals(status)) {
			hint = "check that the API key is valid and the Places API is enabled for it";
		} else if ("OVER_QUERY_LIMIT".equals(status)) {
			hint = "check billing is enabled and the daily/per-second quota isn't exhausted";
		} else if ("INVALID_REQUEST".equals(status)) {
			hint = "check the request parameters (empty keyword/city can cause this)";
		} else {
			hint = "see Google's Places API status codes for details";
		}
		throw new IllegalStateException("Google Places API error: " + status
				+ (errorMessage != null ? " - " + errorMessage : "") + " (" + hint + ")");
	}

	public Map<String, Object> scrapeFullDetails(DataBankDocument doc) {
		if (!isConfigured()) {
			throw new IllegalStateException("google.places.api.key is not configured");
		}
		if (doc.getDetailUrl() == null || doc.getDetailUrl().isBlank()) {
			throw new IllegalStateException("This record has no place reference to scrape - detailUrl is empty");
		}

		Map<String, Object> details = placeDetails(doc.getDetailUrl());
		assertOkStatus(details);
		GooglePlaceExtractor.PlaceDetails extracted = placeExtractor.extract(details);
		ReviewExtractor.ReviewSummary review = reviewExtractor.extract(details);

		Map<String, Object> full = new LinkedHashMap<>();
		full.put("companyName", extracted.name != null ? extracted.name : doc.getCompanyName());
		full.put("phone", extracted.phone);
		full.put("website", extracted.website);
		full.put("mapUrl", extracted.mapUrl);
		full.put("category", extracted.category);
		full.put("city", extracted.city != null ? extracted.city : doc.getCity());
		full.put("state", extracted.state);
		full.put("country", extracted.country);
		full.put("openingHours", extracted.openingHoursSummary);
		full.put("rating", review.rating);
		full.put("reviewCount", review.reviewCount);
		full.put("address", doc.getAddress());
		full.put("placeId", doc.getDetailUrl());

		return full;
	}

	private String buildQuery(String keyword, String category, String city, String state, String country) {
		StringBuilder q = new StringBuilder();
		if (keyword != null && !keyword.isBlank()) {
			q.append(keyword);
		}
		if (category != null && !category.isBlank()) {
			q.append(" ").append(category);
		}
		if (city != null && !city.isBlank()) {
			q.append(" in ").append(city);
		}
		if (state != null && !state.isBlank()) {
			q.append(", ").append(state);
		}
		if (country != null && !country.isBlank()) {
			q.append(", ").append(country);
		}
		return q.toString().trim();
	}

	@SuppressWarnings("unchecked")
	private Map<String, Object> textSearch(String query, String pageToken) {
		UriComponentsBuilder builder = UriComponentsBuilder.fromHttpUrl(TEXT_SEARCH_URL).queryParam("key",
				resolveApiKey());
		if (pageToken != null) {
			builder.queryParam("pagetoken", pageToken);
		} else {
			builder.queryParam("query", query);
		}
		return restTemplate.getForObject(builder.toUriString(), Map.class);
	}

	@SuppressWarnings("unchecked")
	private Map<String, Object> placeDetails(String placeId) {
		String fields = "name,international_phone_number,formatted_phone_number,website,url,types,"
				+ "address_components,opening_hours,rating,user_ratings_total";
		String url = UriComponentsBuilder.fromHttpUrl(DETAILS_URL).queryParam("place_id", placeId)
				.queryParam("fields", fields).queryParam("key", resolveApiKey()).toUriString();
		return restTemplate.getForObject(url, Map.class);
	}
}