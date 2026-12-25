package com.codewithhimanshu.leadscraping.service;

import com.codewithhimanshu.leadscraping.entity.LeadCollectionJob;
import com.codewithhimanshu.leadscraping.entity.RawLeadCapture;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import com.codewithhimanshu.users.entity1.AppUser;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

@Service
public class GoogleMapsScraperService {

	@Value("${google.places.api.key:}")
	private String apiKey;

	private final RestTemplate restTemplate = new RestTemplate();
	private final GoogleMapsParser parser = new GoogleMapsParser();
	private final GooglePlaceExtractor placeExtractor = new GooglePlaceExtractor();
	private final ReviewExtractor reviewExtractor = new ReviewExtractor();

	@Autowired
	private LeadCollectionJobService jobService;

	@Autowired
	private AppUserServiceImpl userService;

	private static final String TEXT_SEARCH_URL = "https://maps.googleapis.com/maps/api/place/textsearch/json";
	private static final String DETAILS_URL = "https://maps.googleapis.com/maps/api/place/details/json";

	/**
	 * Prefers the logged-in user's account-level Google Places key; falls back to
	 * application.properties.
	 */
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

	@Async("leadScrapingExecutor")
	public CompletableFuture<LeadCollectionJob> run(Long jobId) {
		LeadCollectionJob job = jobService.getById(jobId);
		String resolvedKey = resolveApiKey();
		if (resolvedKey == null || resolvedKey.isBlank()) {
			return CompletableFuture.completedFuture(jobService.fail(jobId, "google.places.api.key is not configured"));
		}

		jobService.markRunning(jobId);
		try {
			String query = buildQuery(job);
			int wanted = job.getNumberOfLeads() == null ? 50 : job.getNumberOfLeads();

			List<GoogleMapsParser.PlaceSummary> collected = new ArrayList<>();
			String pageToken = null;
			int guardLoops = 0;
			do {
				Map<String, Object> response = textSearch(query, pageToken, resolvedKey);
				collected.addAll(parser.parseTextSearch(response));
				pageToken = parser.nextPageToken(response);
				guardLoops++;

			} while (pageToken != null && collected.size() < wanted && guardLoops < 3);

			List<RawLeadCapture> captures = new ArrayList<>();
			for (GoogleMapsParser.PlaceSummary summary : collected) {
				if (captures.size() >= wanted) {
					break;
				}
				captures.add(toRawLeadCapture(job, summary, resolvedKey));
			}

			jobService.ingestResults(jobId, captures);
			return CompletableFuture.completedFuture(jobService.complete(jobId));
		} catch (Exception e) {
			return CompletableFuture
					.completedFuture(jobService.fail(jobId, "Google Maps collection failed: " + e.getMessage()));
		}
	}

	private String buildQuery(LeadCollectionJob job) {
		StringBuilder q = new StringBuilder();
		if (job.getKeyword() != null && !job.getKeyword().isBlank()) {
			q.append(job.getKeyword());
		}
		if (job.getCategory() != null && !job.getCategory().isBlank()) {
			q.append(" ").append(job.getCategory());
		}
		if (job.getCity() != null && !job.getCity().isBlank()) {
			q.append(" in ").append(job.getCity());
		}
		if (job.getState() != null && !job.getState().isBlank()) {
			q.append(", ").append(job.getState());
		}
		if (job.getCountry() != null && !job.getCountry().isBlank()) {
			q.append(", ").append(job.getCountry());
		}
		return q.toString().trim();
	}

	@SuppressWarnings("unchecked")
	private Map<String, Object> textSearch(String query, String pageToken, String resolvedKey) {
		UriComponentsBuilder builder = UriComponentsBuilder.fromHttpUrl(TEXT_SEARCH_URL).queryParam("key", resolvedKey);
		if (pageToken != null) {
			builder.queryParam("pagetoken", pageToken);
		} else {
			builder.queryParam("query", query);
		}
		return restTemplate.getForObject(builder.toUriString(), Map.class);
	}

	@SuppressWarnings("unchecked")
	private Map<String, Object> placeDetails(String placeId, String resolvedKey) {
		String fields = "name,international_phone_number,formatted_phone_number,website,url,types,"
				+ "address_components,opening_hours,rating,user_ratings_total";
		String url = UriComponentsBuilder.fromHttpUrl(DETAILS_URL).queryParam("place_id", placeId)
				.queryParam("fields", fields).queryParam("key", resolvedKey).toUriString();
		return restTemplate.getForObject(url, Map.class);
	}

	private RawLeadCapture toRawLeadCapture(LeadCollectionJob job, GoogleMapsParser.PlaceSummary summary,
			String resolvedKey) {
		Map<String, Object> details = placeDetails(summary.placeId, resolvedKey);
		GooglePlaceExtractor.PlaceDetails extracted = placeExtractor.extract(details);
		ReviewExtractor.ReviewSummary review = reviewExtractor.extract(details);

		RawLeadCapture r = new RawLeadCapture();
		r.setCapturedByMethod("SCRAPER");
		r.setLeadSourceCode("GOOGLE_MAPS");
		r.setSourceName("Google Maps");
		r.setSourceUrl(extracted.mapUrl);
		r.setExtractedName(extracted.name != null ? extracted.name : summary.name);
		r.setExtractedCompany(extracted.name != null ? extracted.name : summary.name);
		r.setExtractedPhone(extracted.phone);
		r.setExtractedWebsite(extracted.website);
		r.setExtractedAddress(summary.formattedAddress);
		r.setExtractedCity(extracted.city != null ? extracted.city : job.getCity());
		r.setExtractedState(extracted.state != null ? extracted.state : job.getState());
		r.setExtractedCountry(extracted.country != null ? extracted.country : job.getCountry());
		r.setExtractedIndustry(extracted.category);

		r.setGooglePlaceId(summary.placeId);
		r.setGoogleRating(review.rating != null ? review.rating : summary.rating);
		r.setReviewCount(review.reviewCount != null ? review.reviewCount : summary.userRatingsTotal);
		r.setBusinessCategory(extracted.category);
		r.setOpeningHours(extracted.openingHoursSummary);
		r.setMapUrl(extracted.mapUrl);
		r.setLatitude(summary.latitude);
		r.setLongitude(summary.longitude);
		return r;
	}
}