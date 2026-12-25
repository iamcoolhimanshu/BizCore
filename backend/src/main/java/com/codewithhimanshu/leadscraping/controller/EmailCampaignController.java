package com.codewithhimanshu.leadscraping.controller;

import com.codewithhimanshu.leadscraping.entity.EmailCampaign;
import com.codewithhimanshu.leadscraping.entity.EmailCampaignRecipient;
import com.codewithhimanshu.leadscraping.service.EmailCampaignService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/leadscraping/email-campaigns")
@CrossOrigin("*")
public class EmailCampaignController {

	@Autowired
	private EmailCampaignService service;

	private static final byte[] TRANSPARENT_PIXEL = java.util.Base64.getDecoder().decode(
			"R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==");

	@GetMapping("/getAll")
	public List<EmailCampaign> getAll() {
		return service.getAll();
	}

	@GetMapping("/get/{id}")
	public ResponseEntity<?> getById(@PathVariable Long id) {
		return ResponseEntity.ok(service.getById(id));
	}

	@PostMapping("/add")
	public ResponseEntity<?> create(@RequestBody EmailCampaign campaign) {
		return ResponseEntity.ok(service.create(campaign));
	}

	/** Body: { "leadIds": [1,2,3] } */
	@PostMapping("/{id}/recipients")
	public ResponseEntity<?> addRecipients(@PathVariable Long id, @RequestBody Map<String, List<Integer>> body) {
		return ResponseEntity.ok(service.addRecipientsFromLeads(id, body.get("leadIds")));
	}

	@GetMapping("/{id}/recipients")
	public List<EmailCampaignRecipient> getRecipients(@PathVariable Long id) {
		return service.getRecipients(id);
	}

	/** Body (optional): { "trackingBaseUrl": "https://yourdomain.com/api" } */
	@PostMapping("/{id}/send")
	public ResponseEntity<?> send(@PathVariable Long id, @RequestBody(required = false) Map<String, String> body) {
		String trackingBaseUrl = body != null ? body.get("trackingBaseUrl") : null;
		return ResponseEntity.ok(service.send(id, trackingBaseUrl));
	}

	@PutMapping("/{id}/pause")
	public ResponseEntity<?> pause(@PathVariable Long id) {
		return ResponseEntity.ok(service.pause(id));
	}

	/** Open-rate tracking pixel. */
	@GetMapping(value = "/track/open/{token}", produces = MediaType.IMAGE_GIF_VALUE)
	public void trackOpen(@PathVariable String token, HttpServletResponse response) throws IOException {
		service.trackOpen(token);
		response.setContentType(MediaType.IMAGE_GIF_VALUE);
		response.getOutputStream().write(TRANSPARENT_PIXEL);
	}

	/** Click-rate tracking redirect. */
	@GetMapping("/track/click/{token}")
	public void trackClick(@PathVariable String token, @RequestParam(required = false) String url,
			HttpServletRequest request, HttpServletResponse response) throws IOException {
		service.trackClick(token);
		response.sendRedirect(url != null && !url.isBlank() ? url : "/");
	}
}
