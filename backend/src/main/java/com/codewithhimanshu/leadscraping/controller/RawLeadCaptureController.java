package com.codewithhimanshu.leadscraping.controller;

import com.codewithhimanshu.leadscraping.entity.RawLeadCapture;
import com.codewithhimanshu.leadscraping.service.RawLeadCaptureService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.HttpServletRequest;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/leadscraping/raw-leads")
@CrossOrigin("*")
public class RawLeadCaptureController {

	@Autowired
	private RawLeadCaptureService service;

	@GetMapping("/getAll")
	public List<RawLeadCapture> getAll() {
		return service.getAll();
	}

	@GetMapping("/status/{status}")
	public List<RawLeadCapture> byStatus(@PathVariable String status) {
		return service.getByStatus(status);
	}

	@GetMapping("/get/{id}")
	public ResponseEntity<?> getById(@PathVariable Long id) {
		return ResponseEntity.ok(service.getById(id));
	}

	@GetMapping("/byJob/{jobId}")
	public List<RawLeadCapture> byJob(@PathVariable Long jobId) {
		return service.getByJob(jobId);
	}

	@PostMapping("/fromScraper/{jobId}")
	public ResponseEntity<?> fromScraper(@PathVariable Long jobId, @RequestBody RawLeadCapture capture) {
		return ResponseEntity.ok(service.createFromScraper(jobId, capture));
	}

	@PostMapping("/fromScraper/{jobId}/bulk")
	public ResponseEntity<?> fromScraperBulk(@PathVariable Long jobId, @RequestBody List<RawLeadCapture> captures) {
		return ResponseEntity
				.ok(captures.stream().map(c -> service.createFromScraper(jobId, c)).collect(Collectors.toList()));
	}

	@PostMapping("/fromImport/{batchId}")
	public ResponseEntity<?> fromImport(@PathVariable String batchId, @RequestBody List<RawLeadCapture> captures) {
		return ResponseEntity.ok(service.bulkImport(batchId, captures));
	}

	@PostMapping("/manual")
	public ResponseEntity<?> manual(@RequestBody RawLeadCapture capture) {
		return ResponseEntity.ok(service.createManual(capture));
	}

	@PostMapping("/{id}/validate")
	public ResponseEntity<?> validate(@PathVariable Long id) {
		return ResponseEntity.ok(service.validate(id));
	}

	@PostMapping("/{id}/check-duplicate")
	public ResponseEntity<?> checkDuplicate(@PathVariable Long id) {
		return ResponseEntity.ok(service.checkDuplicate(id));
	}

	@PostMapping("/{id}/score")
	public ResponseEntity<?> score(@PathVariable Long id) {
		return ResponseEntity.ok(service.score(id));
	}

	@PostMapping("/{id}/convert")
	public ResponseEntity<?> convert(@PathVariable Long id) {
		return ResponseEntity.ok(service.convertToLead(id));
	}

	@PostMapping("/{id}/reject")
	public ResponseEntity<?> reject(@PathVariable Long id, @RequestBody(required = false) Map<String, String> body) {
		String reason = body != null ? body.get("reason") : null;
		return ResponseEntity.ok(service.reject(id, reason));
	}

	@PostMapping("/{id}/not-duplicate")
	public ResponseEntity<?> notDuplicate(@PathVariable Long id) {
		return ResponseEntity.ok(service.markNotDuplicate(id));
	}

	@PostMapping("/public/submit")
	public ResponseEntity<?> publicSubmit(@RequestBody Map<String, Object> body, HttpServletRequest request) {
		RawLeadCapture capture = new RawLeadCapture();
		capture.setExtractedFirstName((String) body.get("first_name"));
		capture.setExtractedLastName((String) body.get("last_name"));
		capture.setExtractedName(body.get("name") != null ? (String) body.get("name")
				: combine(body.get("first_name"), body.get("last_name")));
		capture.setExtractedEmail((String) body.get("email"));
		capture.setExtractedPhone((String) body.get("phone"));
		capture.setExtractedCompany((String) body.get("company_name"));
		capture.setSourceUrl((String) body.get("source_url"));
		capture.setLeadSourceCode((String) body.get("lead_source_code"));
		capture.setCaptchaProvider((String) body.get("captcha_provider"));
		capture.setCaptchaToken((String) body.get("captcha_token"));
		capture.setSubmissionFingerprint((String) body.get("submission_fingerprint"));
		capture.setConsentEmail(Boolean.TRUE.equals(body.get("consent_email")));
		capture.setConsentPhone(Boolean.TRUE.equals(body.get("consent_phone")));

		String formKey = (String) body.get("form_key"); // identifies which org/tenant this form belongs to
		String honeypot = (String) body.get("hp_field"); // hidden field that real users never fill in
		String ip = request.getHeader("X-Forwarded-For") != null ? request.getHeader("X-Forwarded-For")
				: request.getRemoteAddr();
		String userAgent = request.getHeader("User-Agent");
		String origin = request.getHeader("Origin");

		RawLeadCapture result = service.submitPublicForm(formKey, origin, capture, honeypot, ip, userAgent);

		if ("REJECTED".equals(result.getProcessingStatus())) {
			return ResponseEntity.ok(Map.of("status", "rejected"));
		}
		return ResponseEntity.ok(Map.of("status", "received", "submissionId", result.getId()));
	}

	private String combine(Object first, Object last) {
		String f = first == null ? "" : first.toString();
		String l = last == null ? "" : last.toString();
		return (f + " " + l).trim();
	}
}