package com.codewithhimanshu.leadscraping.service;

import com.codewithhimanshu.leadscraping.entity.LeadCollectionJob;
import com.codewithhimanshu.leadscraping.entity.RawLeadCapture;
import com.codewithhimanshu.leadscraping.exception.ValidationException;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class ExtensionCaptureService {

	@Autowired
	private LeadCollectionJobService jobService;

	@Autowired
	private AppUserServiceImpl appUserService;

	private Long orgId() {
		try {
			return appUserService.getLoggedInUserAccountId();
		} catch (Exception e) {
			return null;
		}
	}

	public RawLeadCapture capture(RawLeadCapture in, String pageUrl, String pageTitle) {
		if (in == null) {
			throw new ValidationException("Capture payload is required");
		}
		boolean hasAnything = notBlank(in.getExtractedName()) || notBlank(in.getExtractedEmail())
				|| notBlank(in.getExtractedPhone()) || notBlank(in.getExtractedCompany());
		if (!hasAnything) {
			throw new ValidationException(
					"At least one of name, email, phone, or company must be captured from the page");
		}

		Long org = in.getOrgId() != null ? in.getOrgId() : orgId();
		if (org == null) {
			throw new ValidationException("Not authenticated - cannot determine which account to save this lead to");
		}
		LeadCollectionJob job = jobService.createNewExtensionJob(org, null, in.getExtractedIndustry(),
				in.getExtractedCity());

		in.setId(null);
		in.setCapturedByMethod("EXTENSION");
		if (in.getLeadSourceCode() == null || in.getLeadSourceCode().isBlank()) {
			in.setLeadSourceCode("BROWSER_EXTENSION");
		}
		in.setSourceName(
				in.getSourceName() == null || in.getSourceName().isBlank() ? "Browser Extension" : in.getSourceName());
		in.setSourceUrl(pageUrl);
		in.setSourcePageTitle(pageTitle);

		jobService.ingestResults(job.getId(), List.of(in));

		return in;
	}

	public List<RawLeadCapture> captureBulk(List<RawLeadCapture> ins, String defaultPageTitle) {
		if (ins == null || ins.isEmpty()) {
			throw new ValidationException("Capture payload is required");
		}

		Long org = orgId();
		if (org == null) {
			throw new ValidationException("Not authenticated - cannot determine which account to save this lead to");
		}
		String category = firstNonBlank(ins, RawLeadCapture::getExtractedIndustry);
		String city = firstNonBlank(ins, RawLeadCapture::getExtractedCity);
		LeadCollectionJob job = jobService.createNewExtensionJob(org, null, category, city);

		List<RawLeadCapture> prepared = new ArrayList<>();
		for (RawLeadCapture in : ins) {
			boolean hasAnything = notBlank(in.getExtractedName()) || notBlank(in.getExtractedEmail())
					|| notBlank(in.getExtractedPhone()) || notBlank(in.getExtractedCompany());
			if (!hasAnything) {
				continue;
			}

			in.setId(null);
			in.setOrgId(org);
			in.setCapturedByMethod("EXTENSION");
			if (in.getLeadSourceCode() == null || in.getLeadSourceCode().isBlank()) {
				in.setLeadSourceCode("BROWSER_EXTENSION");
			}
			in.setSourceName(in.getSourceName() == null || in.getSourceName().isBlank() ? "Browser Extension"
					: in.getSourceName());
			if (in.getSourcePageTitle() == null || in.getSourcePageTitle().isBlank()) {
				in.setSourcePageTitle(defaultPageTitle);
			}
			prepared.add(in);
		}

		if (prepared.isEmpty()) {
			throw new ValidationException("At least one record must contain a name, email, phone, or company to save");
		}

		jobService.ingestResults(job.getId(), prepared);
		return prepared;
	}

	private boolean notBlank(String s) {
		return s != null && !s.isBlank();
	}

	private String firstNonBlank(List<RawLeadCapture> ins, java.util.function.Function<RawLeadCapture, String> getter) {
		for (RawLeadCapture in : ins) {
			String val = getter.apply(in);
			if (notBlank(val)) {
				return val;
			}
		}
		return null;
	}
}