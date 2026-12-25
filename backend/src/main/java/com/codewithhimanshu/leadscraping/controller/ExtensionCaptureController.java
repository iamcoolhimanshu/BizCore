package com.codewithhimanshu.leadscraping.controller;

import com.codewithhimanshu.leadscraping.entity.RawLeadCapture;
import com.codewithhimanshu.leadscraping.exception.ValidationException;
import com.codewithhimanshu.leadscraping.service.ExtensionCaptureService;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/leadscraping/extension")
@CrossOrigin("*")
public class ExtensionCaptureController {

	@Autowired
	private ExtensionCaptureService service;

	@Autowired
	private AppUserServiceImpl appUserService;

	@PostMapping("/capture")
	public ResponseEntity<?> capture(@RequestBody Map<String, Object> body) {
		Long orgId;
		boolean authenticated = true;
		try {
			orgId = appUserService.getLoggedInUserAccountId();
		} catch (Exception ex) {
			orgId = null;
			authenticated = false;
		}
		if (!authenticated) {
			throw new ValidationException(
					"Not authenticated. Open the SureCRM extension popup and log in again, then retry.");
		}
		if (orgId == null) {
			throw new ValidationException("This login is a Super Admin account with no organization assigned. "
					+ "Log in to the extension with an org-linked user (not sysadmin) to capture leads.");
		}

		RawLeadCapture in = fromBody(body, orgId);

		String pageUrl = (String) body.get("pageUrl");
		String pageTitle = (String) body.get("pageTitle");

		RawLeadCapture result = service.capture(in, pageUrl, pageTitle);
		return ResponseEntity.ok(result);
	}

	@PostMapping("/capture-bulk")
	public ResponseEntity<?> captureBulk(@RequestBody Map<String, Object> body) {
		Long orgId;
		boolean authenticated = true;
		try {
			orgId = appUserService.getLoggedInUserAccountId();
		} catch (Exception ex) {
			orgId = null;
			authenticated = false;
		}
		if (!authenticated) {
			throw new ValidationException(
					"Not authenticated. Open the SureCRM extension popup and log in again, then retry.");
		}
		if (orgId == null) {
			throw new ValidationException("This login is a Super Admin account with no organization assigned. "
					+ "Log in to the extension with an org-linked user (not sysadmin) to capture leads.");
		}

		@SuppressWarnings("unchecked")
		List<Map<String, Object>> rawRecords = (List<Map<String, Object>>) body.get("records");
		if (rawRecords == null || rawRecords.isEmpty()) {
			throw new ValidationException("records array is required and must not be empty");
		}

		List<RawLeadCapture> captures = new ArrayList<>();
		for (Map<String, Object> record : rawRecords) {
			RawLeadCapture in = fromBody(record, orgId);
			in.setSourceUrl((String) record.get("pageUrl"));
			in.setSourcePageTitle((String) record.get("pageTitle"));
			captures.add(in);
		}

		List<RawLeadCapture> result = service.captureBulk(captures, null);
		return ResponseEntity.ok(result);
	}

	private RawLeadCapture fromBody(Map<String, Object> body, Long orgId) {
		RawLeadCapture in = new RawLeadCapture();
		in.setOrgId(orgId);
		in.setExtractedName((String) body.get("extractedName"));
		in.setExtractedFirstName((String) body.get("extractedFirstName"));
		in.setExtractedLastName((String) body.get("extractedLastName"));
		in.setExtractedEmail((String) body.get("extractedEmail"));
		in.setExtractedPhone((String) body.get("extractedPhone"));
		in.setExtractedCompany((String) body.get("extractedCompany"));
		in.setExtractedJobTitle((String) body.get("extractedJobTitle"));
		in.setExtractedWebsite((String) body.get("extractedWebsite"));
		in.setExtractedIndustry((String) body.get("extractedIndustry"));
		in.setExtractedCity((String) body.get("extractedCity"));
		in.setExtractedState((String) body.get("extractedState"));
		in.setExtractedCountry((String) body.get("extractedCountry"));
		in.setExtractedAddress((String) body.get("extractedAddress"));
		in.setLinkedinProfileUrl((String) body.get("linkedinProfileUrl"));
		in.setCompanyLinkedinUrl((String) body.get("companyLinkedinUrl"));
		in.setCurrentCompany((String) body.get("currentCompany"));
		in.setLeadSourceCode((String) body.get("leadSourceCode"));
		return in;
	}
}