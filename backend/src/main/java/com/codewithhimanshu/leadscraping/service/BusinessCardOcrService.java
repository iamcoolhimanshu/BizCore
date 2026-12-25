package com.codewithhimanshu.leadscraping.service;

import com.codewithhimanshu.leadscraping.entity.LeadCollectionJob;
import com.codewithhimanshu.leadscraping.entity.RawLeadCapture;
import com.codewithhimanshu.leadscraping.exception.ValidationException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import com.codewithhimanshu.users.entity1.AppUser;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class BusinessCardOcrService {

	@Value("${ocr.space.api.key:}")
	private String apiKey;

	private final RestTemplate restTemplate = new RestTemplate();
	private final BusinessCardParser parser = new BusinessCardParser();
	private static final String OCR_URL = "https://api.ocr.space/parse/image";

	@Autowired
	private LeadCollectionJobService jobService;

	@Autowired
	private AppUserServiceImpl userService;

	private String resolveApiKey() {
		try {
			AppUser user = userService.getLoggedInUser();
			if (user != null && user.getOcrSpaceApiKey() != null && !user.getOcrSpaceApiKey().isBlank()) {
				return user.getOcrSpaceApiKey();
			}
		} catch (Exception ignored) {
		}
		return apiKey;
	}

	public boolean isConfigured() {
		String resolvedKey = resolveApiKey();
		return resolvedKey != null && !resolvedKey.isBlank();
	}

	public LeadCollectionJob run(Long jobId, List<MultipartFile> images) {
		String resolvedKey = resolveApiKey();
		if (resolvedKey == null || resolvedKey.isBlank()) {
			return jobService.fail(jobId, "ocr.space.api.key is not configured");
		}
		LeadCollectionJob job = jobService.getById(jobId);
		jobService.markRunning(jobId);
		try {
			List<RawLeadCapture> captures = new ArrayList<>();
			List<String> errors = new ArrayList<>();
			for (MultipartFile image : images) {
				String fileName = image.getOriginalFilename() != null ? image.getOriginalFilename() : "card.jpg";
				try {
					String text = extractText(image, resolvedKey);
					if (text == null || text.isBlank()) {
						errors.add(fileName + ": OCR returned empty text");
						continue;
					}
					captures.add(toRawLeadCapture(job, text, fileName));
				} catch (Exception ex) {
					errors.add(fileName + ": " + ex.getMessage());
				}
			}
			jobService.ingestResults(jobId, captures);
			LeadCollectionJob completed = jobService.complete(jobId);
			if (!errors.isEmpty()) {
				completed.setErrorMessage(errors.size() + " of " + images.size() + " card image(s) could not be OCR'd: "
						+ String.join(" | ", errors));
			}
			return completed;
		} catch (Exception e) {
			return jobService.fail(jobId, "Business card OCR failed: " + e.getMessage());
		}
	}

	@SuppressWarnings("unchecked")
	private String extractText(MultipartFile image, String resolvedKey) throws Exception {
		if (image == null || image.isEmpty()) {
			throw new ValidationException("Empty business card image");
		}

		MultiValueMap<String, Object> form = new LinkedMultiValueMap<>();
		form.add("apikey", resolvedKey);
		form.add("language", "eng");
		form.add("OCREngine", "2");
		form.add("scale", "true");
		form.add("isTable", "false");
		form.add("file", new ByteArrayResource(image.getBytes()) {
			@Override
			public String getFilename() {
				return image.getOriginalFilename() != null ? image.getOriginalFilename() : "card.jpg";
			}
		});

		HttpHeaders headers = new HttpHeaders();
		headers.setContentType(MediaType.MULTIPART_FORM_DATA);
		HttpEntity<MultiValueMap<String, Object>> entity = new HttpEntity<>(form, headers);

		Map<String, Object> response;
		try {
			response = restTemplate.postForObject(OCR_URL, entity, Map.class);
		} catch (Exception e) {
			throw new ValidationException("OCR request failed: " + e.getMessage());
		}
		if (response == null) {
			throw new ValidationException("No response from OCR provider");
		}
		if (Boolean.TRUE.equals(response.get("IsErroredOnProcessing"))) {
			Object err = response.get("ErrorMessage");
			throw new ValidationException("OCR provider error: " + err);
		}
		Object parsedResults = response.get("ParsedResults");
		if (!(parsedResults instanceof List) || ((List<Object>) parsedResults).isEmpty()) {
			throw new ValidationException("OCR provider returned no parsed results");
		}
		Object first = ((List<Object>) parsedResults).get(0);
		if (first instanceof Map) {
			Object text = ((Map<String, Object>) first).get("ParsedText");
			if (text == null || text.toString().isBlank()) {
				throw new ValidationException("OCR provider returned empty parsed text");
			}
			return text.toString();
		}
		throw new ValidationException("Unexpected OCR provider response format");
	}

	private RawLeadCapture toRawLeadCapture(LeadCollectionJob job, String ocrText, String fileName) {
		BusinessCardParser.CardFields fields = parser.parse(ocrText);

		RawLeadCapture r = new RawLeadCapture();
		r.setCapturedByMethod("OCR");
		r.setLeadSourceCode("BUSINESS_CARD_OCR");
		r.setSourceName("Business Card Scan");
		r.setSourcePageTitle(fileName);
		r.setRawPayload(ocrText);

		r.setExtractedName(fields.name);
		r.setExtractedJobTitle(fields.jobTitle);
		r.setExtractedCompany(fields.company);
		r.setExtractedEmail(fields.email);
		r.setExtractedPhone(fields.phone);
		r.setExtractedWebsite(fields.website);
		r.setExtractedAddress(fields.address);
		r.setExtractedCity(job.getCity());
		r.setExtractedState(job.getState());
		r.setExtractedCountry(job.getCountry());
		return r;
	}
}