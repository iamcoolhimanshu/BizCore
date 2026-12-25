package com.codewithhimanshu.leadscraping.service;

import com.codewithhimanshu.demo.Entity.Leads;
import com.codewithhimanshu.demo.Repository.LeadsRepository;
import com.codewithhimanshu.leadscraping.entity.PublicFormKey;
import com.codewithhimanshu.leadscraping.entity.RawLeadCapture;
import com.codewithhimanshu.leadscraping.repository.RawLeadCaptureRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.regex.Pattern;

@Service
public class RawLeadCaptureService {

	@Autowired
	private RawLeadCaptureRepository repo;

	@Autowired
	private PlatformTransactionManager txManager;

	@Autowired
	private LeadsRepository leadsRepository;

	@Autowired
	private CaptchaVerificationService captchaService;

	@Autowired
	private AppUserServiceImpl appUserService;

	@Autowired
	private PublicFormKeyService formKeyService;

	@Autowired
	private LeadMasterService leadMasterService;

	private static final Pattern EMAIL_PATTERN = Pattern.compile("^[\\w.+-]+@[\\w-]+\\.[a-zA-Z]{2,}$");
	private static final Pattern PHONE_PATTERN = Pattern.compile("^[+]?[0-9 ()-]{7,20}$");

	private Long orgId() {
		try {
			return appUserService.getLoggedInUserAccountId();
		} catch (Exception e) {
			return null;
		}
	}

	public List<RawLeadCapture> getAll() {
		Long org = orgId();
		return org != null ? repo.findByOrgIdOrderByCreatedAtDesc(org) : repo.findAll();
	}

	public List<RawLeadCapture> getByStatus(String status) {
		Long org = orgId();
		if (org != null) {
			return repo.findByOrgIdAndProcessingStatus(org, status);
		}
		return repo.findAll();
	}

	public RawLeadCapture getById(Long id) {
		return repo.findById(id).orElseThrow(() -> new RuntimeException("Raw lead capture not found: " + id));
	}

	public List<RawLeadCapture> getByJob(Long jobId) {
		return repo.findByScraperJobId(jobId);
	}

	public RawLeadCapture createFromScraper(Long scraperJobId, RawLeadCapture in) {
		in.setId(null);
		in.setScraperJobId(scraperJobId);
		if (in.getCapturedByMethod() == null) {
			in.setCapturedByMethod("SCRAPER");
		}
		if (in.getOrgId() == null) {
			in.setOrgId(orgId());
		}
		in.setProcessingStatus("CAPTURED");
		RawLeadCapture saved = repo.save(in);
		return autoProcess(saved.getId());
	}

	public RawLeadCapture createFromImport(String batchId, RawLeadCapture in) {
		in.setId(null);
		in.setImportBatchId(batchId);
		if (in.getCapturedByMethod() == null) {
			in.setCapturedByMethod("CSV_IMPORT");
		}
		in.setOrgId(orgId());
		in.setProcessingStatus("CAPTURED");
		RawLeadCapture saved = repo.save(in);
		return autoProcess(saved.getId());
	}

	public List<Map<String, Object>> bulkImport(String batchId, List<RawLeadCapture> captures) {
		TransactionTemplate tx = new TransactionTemplate(txManager);
		List<Map<String, Object>> results = new ArrayList<>();
		int rowNum = 0;
		for (RawLeadCapture capture : captures) {
			rowNum++;
			Map<String, Object> result = new LinkedHashMap<>();
			result.put("row", rowNum);
			try {
				RawLeadCapture saved = tx.execute(status -> createFromImport(batchId, capture));
				result.put("success", true);
				result.put("data", saved);
			} catch (DataIntegrityViolationException e) {
				result.put("success", false);
				result.put("error", "Duplicate or constraint conflict (org + website/email/phone already exists)");
			} catch (Exception e) {
				result.put("success", false);
				result.put("error", e.getMessage() != null ? e.getMessage() : "Import failed for this row");
			}
			results.add(result);
		}
		return results;
	}

	public RawLeadCapture createManual(RawLeadCapture in) {
		in.setId(null);
		in.setCapturedByMethod("MANUAL");
		in.setOrgId(orgId());
		in.setProcessingStatus("CAPTURED");
		RawLeadCapture saved = repo.save(in);
		return autoProcess(saved.getId());
	}

	public RawLeadCapture submitPublicForm(String formKey, String originHeader, RawLeadCapture in, String honeypotValue,
			String ipAddress, String userAgent) {

		PublicFormKey key = formKeyService.resolve(formKey);
		if (key == null) {
			RawLeadCapture rejected = new RawLeadCapture();
			rejected.setCapturedByMethod("PUBLIC_FORM");
			rejected.setProcessingStatus("REJECTED");
			rejected.setRejectionReason("Invalid or revoked form key");
			rejected.setIpAddress(ipAddress);
			rejected.setUserAgent(userAgent);

			return rejected;
		}
		if (!formKeyService.originAllowed(key, originHeader)) {
			RawLeadCapture rejected = new RawLeadCapture();
			rejected.setOrgId(key.getOrgId());
			rejected.setCapturedByMethod("PUBLIC_FORM");
			rejected.setProcessingStatus("REJECTED");
			rejected.setRejectionReason("Origin not allowed for this form key");
			rejected.setIpAddress(ipAddress);
			rejected.setUserAgent(userAgent);
			return repo.save(rejected);
		}

		Long org = key.getOrgId();
		in.setId(null);
		in.setCapturedByMethod("PUBLIC_FORM");
		in.setOrgId(org);
		if (in.getLeadSourceCode() == null || in.getLeadSourceCode().isBlank()) {
			in.setLeadSourceCode(key.getLeadSourceCode());
		}
		in.setIpAddress(ipAddress);
		in.setUserAgent(userAgent);
		in.setProcessingStatus("CAPTURED");

		if (honeypotValue != null && !honeypotValue.isBlank()) {
			in.setHoneypotTriggered(true);
			in.setFraudFlag(true);
			in.setProcessingStatus("REJECTED");
			in.setRejectionReason("Honeypot field was filled - likely a bot");
			return repo.save(in);
		}

		if (in.getSubmissionFingerprint() != null) {
			boolean recentDuplicate = repo.existsByOrgIdAndSubmissionFingerprintAndCreatedAtAfter(org,
					in.getSubmissionFingerprint(), LocalDateTime.now().minusSeconds(60));
			if (recentDuplicate) {
				in.setFraudFlag(true);
				in.setProcessingStatus("REJECTED");
				in.setRejectionReason("Duplicate submission detected within throttle window");
				return repo.save(in);
			}
		}

		CaptchaVerificationService.CaptchaResult result = captchaService.verify(in.getCaptchaProvider(),
				in.getCaptchaToken(), ipAddress);
		in.setCaptchaVerified(result.verified);
		in.setCaptchaVerifiedAt(LocalDateTime.now());
		in.setCaptchaScore(result.score);
		in.setCaptchaErrorCode(result.errorCode);

		if (!result.verified) {
			in.setProcessingStatus("REJECTED");
			in.setRejectionReason("CAPTCHA verification failed: " + result.errorCode);
			in.setBotRiskLevel("HIGH");
			return repo.save(in);
		}

		RawLeadCapture saved = repo.save(in);
		return autoProcess(saved.getId());
	}

	public RawLeadCapture autoProcess(Long id) {
		validate(id);
		RawLeadCapture current = getById(id);
		if (!"INVALID".equals(current.getProcessingStatus()) && !"REJECTED".equals(current.getProcessingStatus())) {
			checkDuplicate(id);
			current = getById(id);
			if (!Boolean.TRUE.equals(current.getIsDuplicate())) {
				score(id);
			}

			current = getById(id);
			if ("VALIDATED".equals(current.getProcessingStatus())
					|| "DUPLICATE_REVIEW".equals(current.getProcessingStatus())) {
				leadMasterService.promoteFromRawLead(current);
				repo.save(current);
			}
		}
		return getById(id);
	}

	public RawLeadCapture validate(Long id) {
		RawLeadCapture r = getById(id);
		List<String> errors = new ArrayList<>();

		if (r.getExtractedEmail() != null) {
			r.setExtractedEmail(r.getExtractedEmail().trim().toLowerCase());
		}
		if (r.getExtractedPhone() != null) {
			r.setExtractedPhone(r.getExtractedPhone().replaceAll("[\\s.-]", ""));
		}
		if (r.getExtractedName() == null && (r.getExtractedFirstName() != null || r.getExtractedLastName() != null)) {
			String full = ((r.getExtractedFirstName() == null ? "" : r.getExtractedFirstName()) + " "
					+ (r.getExtractedLastName() == null ? "" : r.getExtractedLastName())).trim();
			r.setExtractedName(full.isBlank() ? null : full);
		}

		boolean hasContact = (r.getExtractedEmail() != null && !r.getExtractedEmail().isBlank())
				|| (r.getExtractedPhone() != null && !r.getExtractedPhone().isBlank());
		if (!hasContact) {
			errors.add("At least one of extracted_email or extracted_phone is required");
		}
		if (r.getExtractedName() == null || r.getExtractedName().isBlank()) {
			errors.add("extracted_name is required");
		}
		if (r.getExtractedEmail() != null && !r.getExtractedEmail().isBlank()
				&& !EMAIL_PATTERN.matcher(r.getExtractedEmail()).matches()) {
			errors.add("extracted_email is not a valid email format");
		}
		if (r.getExtractedPhone() != null && !r.getExtractedPhone().isBlank()
				&& !PHONE_PATTERN.matcher(r.getExtractedPhone()).matches()) {
			errors.add("extracted_phone is not a valid phone format");
		}

		int filled = 0;
		int total = 8;
		if (notBlank(r.getExtractedName()))
			filled++;
		if (notBlank(r.getExtractedEmail()))
			filled++;
		if (notBlank(r.getExtractedPhone()))
			filled++;
		if (notBlank(r.getExtractedCompany()))
			filled++;
		if (notBlank(r.getExtractedJobTitle()))
			filled++;
		if (notBlank(r.getExtractedWebsite()))
			filled++;
		if (notBlank(r.getExtractedCity()))
			filled++;
		if (notBlank(r.getExtractedCountry()))
			filled++;
		r.setDataQualityScore((int) Math.round((filled * 100.0) / total));

		r.setDedupeHash(computeDedupeHash(r));

		if (errors.isEmpty()) {
			r.setValidationStatus("VALID");
			r.setProcessingStatus("VALIDATED");
			r.setValidationErrors(null);
		} else {
			r.setValidationStatus("INVALID");
			r.setProcessingStatus("INVALID");
			r.setValidationErrors(String.join("; ", errors));
		}
		r.setProcessedAt(LocalDateTime.now());
		return repo.save(r);
	}

	public RawLeadCapture checkDuplicate(Long id) {
		RawLeadCapture r = getById(id);
		Long org = r.getOrgId();

		boolean duplicate = false;
		Integer matchedLeadId = null;

		if (notBlank(r.getExtractedEmail())) {
			Optional<Leads> existing = leadsRepository.findByEmailIgnoreCaseAndAccountId(r.getExtractedEmail(), org);
			if (existing.isPresent()) {
				duplicate = true;
				matchedLeadId = existing.get().getId();
			}
		}

		if (!duplicate && notBlank(r.getDedupeHash())) {
			Optional<RawLeadCapture> other = repo.findFirstByOrgIdAndDedupeHashAndIdNot(org, r.getDedupeHash(),
					r.getId());
			if (other.isPresent() && other.get().getConvertedLeadId() != null) {
				duplicate = true;
				matchedLeadId = other.get().getConvertedLeadId();
			}
		}

		r.setIsDuplicate(duplicate);
		r.setDuplicateOfLeadId(matchedLeadId);
		r.setProcessingStatus(duplicate ? "DUPLICATE_REVIEW" : "VALIDATED");
		return repo.save(r);
	}

	public RawLeadCapture score(Long id) {
		RawLeadCapture r = getById(id);
		int s = 0;

		if (notBlank(r.getExtractedEmail()))
			s += 15;
		if (notBlank(r.getExtractedPhone()))
			s += 15;
		if (notBlank(r.getExtractedCompany()))
			s += 15;
		if (notBlank(r.getExtractedJobTitle()))
			s += 10;
		if (notBlank(r.getExtractedWebsite()))
			s += 10;
		if (notBlank(r.getExtractedIndustry()))
			s += 5;
		if (Boolean.TRUE.equals(r.getConsentEmail()) || Boolean.TRUE.equals(r.getConsentPhone()))
			s += 15;
		if (r.getDataQualityScore() != null)
			s += (int) Math.round(r.getDataQualityScore() * 0.15);
		if ("PUBLIC_FORM".equals(r.getCapturedByMethod()) || "MANUAL".equals(r.getCapturedByMethod()))
			s += 10;

		s = Math.min(s, 100);
		r.setLeadScore(s);
		r.setLeadQuality(s >= 70 ? "HOT" : s >= 40 ? "WARM" : "COLD");
		r.setProcessingStatus("VALIDATED");
		return repo.save(r);
	}

	public Leads convertToLead(Long id) {
		RawLeadCapture r = getById(id);

		if (Boolean.TRUE.equals(r.getIsDuplicate())) {
			throw new RuntimeException("Cannot convert: record is flagged as a possible duplicate. Resolve it first.");
		}
		if (!"VALIDATED".equals(r.getProcessingStatus())) {
			throw new RuntimeException(
					"Cannot convert: record must be VALIDATED first (current status: " + r.getProcessingStatus() + ")");
		}

		Leads lead = new Leads();
		String name = r.getExtractedName() == null ? "" : r.getExtractedName().trim();
		String[] parts = name.split("\\s+", 2);
		lead.setFirst_name(parts.length > 0 ? parts[0] : name);
		lead.setLast_name(parts.length > 1 ? parts[1] : "");
		lead.setLeadName(name.isBlank() ? r.getExtractedCompany() : name);
		lead.setEmail(r.getExtractedEmail());
		lead.setMobile(r.getExtractedPhone());
		lead.setCompany(r.getExtractedCompany());
		lead.setJob_title(r.getExtractedJobTitle());
		lead.setWebsite(r.getExtractedWebsite());
		lead.setIndustry(r.getExtractedIndustry());
		lead.setState(r.getExtractedState());
		lead.setCountry(r.getExtractedCountry());
		lead.setAddress(r.getExtractedAddress());
		lead.setSource_name(r.getSourceName());
		lead.setB2c_lead_source(r.getLeadSourceCode());
		lead.setStatus("CAPTURED");
		lead.setLead_score(r.getLeadScore());
		lead.setLead_score_label(r.getLeadQuality());
		lead.setEmail_opt_out(!Boolean.TRUE.equals(r.getConsentEmail()));
		lead.setAccountId(r.getOrgId());

		Leads savedLead = leadsRepository.save(lead);

		r.setConvertedLeadId(savedLead.getId());
		r.setConvertedAt(LocalDateTime.now());
		r.setProcessingStatus("CONVERTED");
		repo.save(r);

		return savedLead;
	}

	public RawLeadCapture reject(Long id, String reason) {
		RawLeadCapture r = getById(id);
		r.setProcessingStatus("REJECTED");
		r.setRejectionReason(reason);
		return repo.save(r);
	}

	public RawLeadCapture markNotDuplicate(Long id) {
		RawLeadCapture r = getById(id);
		r.setIsDuplicate(false);
		r.setProcessingStatus("VALIDATED");
		return repo.save(r);
	}

	private boolean notBlank(String s) {
		return s != null && !s.isBlank();
	}

	private String computeDedupeHash(RawLeadCapture r) {
		try {
			String basis = (nullToEmpty(r.getExtractedEmail()) + "|" + nullToEmpty(r.getExtractedPhone()) + "|"
					+ nullToEmpty(r.getExtractedCompany())).toLowerCase();
			MessageDigest digest = MessageDigest.getInstance("SHA-256");
			byte[] hash = digest.digest(basis.getBytes("UTF-8"));
			StringBuilder hex = new StringBuilder();
			for (byte b : hash) {
				hex.append(String.format("%02x", b));
			}
			return hex.toString();
		} catch (Exception e) {
			return null;
		}
	}

	private String nullToEmpty(String s) {
		return s == null ? "" : s;
	}
}