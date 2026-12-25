package com.codewithhimanshu.leadscraping.service;

import com.codewithhimanshu.databank.entity.DataBankDocument;
import com.codewithhimanshu.databank.entity.DataBankMaster;
import com.codewithhimanshu.databank.service.DataBankService;
import com.codewithhimanshu.exceptions.ResourceNotFoundException;
import com.codewithhimanshu.leadscraping.entity.LeadCollectionJob;
import com.codewithhimanshu.leadscraping.entity.RawLeadCapture;
import com.codewithhimanshu.leadscraping.exception.ValidationException;
import com.codewithhimanshu.leadscraping.repository.LeadCollectionJobRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class LeadCollectionJobService {

	@Autowired
	private LeadCollectionJobRepository repo;

	@Autowired
	private RawLeadCaptureService rawLeadCaptureService;

	@Autowired
	private DataBankService databankService;

	@Autowired
	private AppUserServiceImpl appUserService;

	private Long orgId() {
		try {
			return appUserService.getLoggedInUserAccountId();
		} catch (Exception e) {
			return null;
		}
	}

	public List<LeadCollectionJob> getAll() {
		Long org = orgId();
		return org != null ? repo.findByOrgIdOrderByCreatedAtDesc(org) : repo.findAll();
	}

	public List<LeadCollectionJob> getBySource(String sourceType) {
		Long org = orgId();
		return org != null ? repo.findByOrgIdAndSourceTypeOrderByCreatedAtDesc(org, sourceType) : repo.findAll();
	}

	public List<LeadCollectionJob> getByStatus(String status) {
		Long org = orgId();
		return org != null ? repo.findByOrgIdAndStatus(org, status) : repo.findAll();
	}

	public LeadCollectionJob getById(Long id) {
		return repo.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Lead collection job not found: " + id));
	}

	public LeadCollectionJob findByExternalRunId(String externalRunId) {
		return repo.findByExternalRunId(externalRunId).orElseThrow(
				() -> new ResourceNotFoundException("No collection job found for connector run id: " + externalRunId));
	}

	public LeadCollectionJob createDirectoryJob(String sourceType, String keyword, String category, String city,
			String state, String country, Integer numberOfLeads, String triggeredBy, Long databankId) {

		if (keyword == null || keyword.isBlank()) {
			throw new ValidationException("keyword is required to start a collection job");
		}
		String resolvedSourceType = sourceType == null ? "GOOGLE_MAPS" : sourceType;
		LeadCollectionJob job = new LeadCollectionJob();
		job.setSourceType(resolvedSourceType);
		job.setCollectionMode(category != null && !category.isBlank() ? "CATEGORY"
				: (city != null && !city.isBlank() ? "CITY" : "KEYWORD"));
		job.setKeyword(keyword);
		job.setCategory(category);
		job.setCity(city);
		job.setState(state);
		job.setCountry(country);
		job.setNumberOfLeads(numberOfLeads == null ? 50 : numberOfLeads);
		job.setStatus("QUEUED");
		job.setTriggeredBy(triggeredBy == null ? "manual" : triggeredBy);
		job.setOrgId(orgId());
		job.setRetryCount(0);
		job.setDatabankId(resolveDatabankId(databankId, resolvedSourceType, keyword, category, city, state, country));
		return repo.save(job);
	}

	public LeadCollectionJob createDirectoryJob(String sourceType, String keyword, String category, String city,
			String state, String country, Integer numberOfLeads, String triggeredBy, String scheduleCron,
			Long databankId) {
		LeadCollectionJob job = createDirectoryJob(sourceType, keyword, category, city, state, country, numberOfLeads,
				triggeredBy, databankId);
		if (scheduleCron != null && !scheduleCron.isBlank()) {
			job.setScheduleCron(scheduleCron);
			job.setIsRecurring(true);
			job = repo.save(job);
		}
		return job;
	}

	private Long resolveDatabankId(Long databankId, String sourceType, String keyword, String category, String city,
			String state, String country) {
		if (databankId != null) {
			return databankId;
		}
		DataBankMaster master = databankService.findOrPrepareForJob(sourceType, keyword, category, city, state,
				country);
		return master.getId();
	}

	public LeadCollectionJob createUploadJob(String sourceType, Integer numberOfLeads, String city, String state,
			String country, String triggeredBy, Long databankId) {
		LeadCollectionJob job = new LeadCollectionJob();
		job.setSourceType(sourceType);
		job.setCollectionMode("FILE_UPLOAD");
		job.setCity(city);
		job.setState(state);
		job.setCountry(country);
		job.setNumberOfLeads(numberOfLeads);
		job.setStatus("QUEUED");
		job.setTriggeredBy(triggeredBy == null ? "manual" : triggeredBy);
		job.setOrgId(orgId());
		job.setRetryCount(0);
		job.setDatabankId(
				resolveDatabankId(databankId, sourceType, "business card upload", null, city, state, country));
		return repo.save(job);
	}

	public LeadCollectionJob getOrCreateTodaysExtensionJob(Long orgId) {
		return createNewExtensionJob(orgId, null, null, null);
	}

	public LeadCollectionJob createNewExtensionJob(Long orgId, String keyword, String category, String city) {
		LeadCollectionJob job = new LeadCollectionJob();
		job.setSourceType("EXTENSION");
		job.setCollectionMode("BROWSER_CAPTURE");
		job.setStatus("RUNNING");
		job.setStartedAt(LocalDateTime.now());
		job.setTriggeredBy("browser_extension");
		job.setOrgId(orgId);
		job.setRetryCount(0);
		job.setNumberOfLeads(0);
		job.setDatabankId(resolveDatabankId(null, "EXTENSION", keyword, category, city, null, null));
		return repo.save(job);
	}

	public LeadCollectionJob createLinkedInJob(String collectionMode, String targetUrl, String engagementType,
			String keyword, Integer numberOfLeads, String triggeredBy, Long databankId) {

		if (("EVENT_ATTENDEES".equals(collectionMode) || "POST_ENGAGEMENT".equals(collectionMode))
				&& (targetUrl == null || targetUrl.isBlank())) {
			throw new ValidationException(
					"targetUrl (event or post URL) is required for this LinkedIn collection mode");
		}
		if ("PROFILE_SEARCH".equals(collectionMode) && (keyword == null || keyword.isBlank())) {
			throw new ValidationException("keyword is required for LinkedIn profile-search collection mode");
		}

		LeadCollectionJob job = new LeadCollectionJob();
		job.setSourceType("LINKEDIN");
		job.setCollectionMode(collectionMode);
		job.setTargetUrl(targetUrl);
		job.setEngagementType(engagementType);
		job.setKeyword(keyword);
		job.setNumberOfLeads(numberOfLeads == null ? 50 : numberOfLeads);
		job.setStatus("QUEUED");
		job.setTriggeredBy(triggeredBy == null ? "manual" : triggeredBy);
		job.setOrgId(orgId());
		job.setRetryCount(0);
		job.setDatabankId(resolveDatabankId(databankId, "LINKEDIN", keyword, null, null, null, null));
		return repo.save(job);
	}

	public LeadCollectionJob createLinkedInJob(String collectionMode, String targetUrl, String engagementType,
			String keyword, Integer numberOfLeads, String triggeredBy, String scheduleCron, Long databankId) {
		LeadCollectionJob job = createLinkedInJob(collectionMode, targetUrl, engagementType, keyword, numberOfLeads,
				triggeredBy, databankId);
		if (scheduleCron != null && !scheduleCron.isBlank()) {
			job.setScheduleCron(scheduleCron);
			job.setIsRecurring(true);
			job = repo.save(job);
		}
		return job;
	}

	public LeadCollectionJob markRunning(Long id) {
		LeadCollectionJob job = getById(id);
		job.setStatus("RUNNING");
		job.setStartedAt(LocalDateTime.now());
		return repo.save(job);
	}

	public LeadCollectionJob setExternalRunId(Long id, String externalRunId) {
		LeadCollectionJob job = getById(id);
		job.setExternalRunId(externalRunId);
		return repo.save(job);
	}

	public LeadCollectionJob markCaptchaRequired(Long id) {
		LeadCollectionJob job = getById(id);
		job.setStatus("CAPTCHA_REQUIRED");
		job.setCaptchaRequired(true);
		job.setCaptchaResolved(false);
		return repo.save(job);
	}

	public LeadCollectionJob resumeAfterCaptcha(Long id) {
		LeadCollectionJob job = getById(id);
		if (!Boolean.TRUE.equals(job.getCaptchaRequired())) {
			throw new com.codewithhimanshu.leadscraping.exception.CaptchaException("This job is not waiting on a CAPTCHA");
		}
		job.setCaptchaResolved(true);
		job.setStatus("RUNNING");
		return repo.save(job);
	}

	public LeadCollectionJob ingestResults(Long id, List<RawLeadCapture> records) {
		LeadCollectionJob job = getById(id);
		int created = 0;
		int failed = 0;
		List<DataBankDocument> docsForDatabank = new ArrayList<>();
		List<String> failureReasons = new ArrayList<>();
		for (RawLeadCapture r : records) {

			DataBankDocument doc = toDataBankDocument(r);
			docsForDatabank.add(doc);
			try {

				if (r.getCapturedByMethod() == null || r.getCapturedByMethod().isBlank()) {
					r.setCapturedByMethod("SCRAPER");
				}
				if (r.getLeadSourceCode() == null || r.getLeadSourceCode().isBlank()) {
					r.setLeadSourceCode(job.getSourceType());
				}
				if (r.getSourceName() == null || r.getSourceName().isBlank()) {
					r.setSourceName(job.getSourceType());
				}
				rawLeadCaptureService.createFromScraper(id, r);
				created++;
			} catch (Exception e) {
				failed++;
				String label = doc.getCompanyName() != null && !doc.getCompanyName().isBlank() ? doc.getCompanyName()
						: "record";
				failureReasons.add(label + ": " + e.getMessage());
			}
		}
		job.setRecordsFound((job.getRecordsFound() == null ? 0 : job.getRecordsFound()) + records.size());
		job.setRecordsCreated((job.getRecordsCreated() == null ? 0 : job.getRecordsCreated()) + created);
		job.setRecordsFailed((job.getRecordsFailed() == null ? 0 : job.getRecordsFailed()) + failed);
		if (!failureReasons.isEmpty()) {
			String reasons = String.join(" | ", failureReasons);
			job.setErrorMessage(job.getErrorMessage() == null || job.getErrorMessage().isBlank() ? reasons
					: job.getErrorMessage() + " | " + reasons);
		}

		if (job.getDatabankId() != null && !docsForDatabank.isEmpty()) {
			databankService.appendDocuments(job.getDatabankId(), docsForDatabank);
		}
		return repo.save(job);
	}

	private DataBankDocument toDataBankDocument(RawLeadCapture r) {
		DataBankDocument doc = new DataBankDocument();
		doc.setCompanyName(r.getExtractedCompany() != null ? r.getExtractedCompany() : r.getExtractedName());
		doc.setCity(r.getExtractedCity());
		doc.setEmail(r.getExtractedEmail());
		doc.setWebsite(r.getExtractedWebsite());
		doc.setPhone(r.getExtractedPhone());
		doc.setAddress(r.getExtractedAddress());
		doc.setDetailUrl(r.getGooglePlaceId() != null ? r.getGooglePlaceId() : r.getSourceUrl());
		doc.setScraped(true);
		return doc;
	}

	public LeadCollectionJob complete(Long id) {
		LeadCollectionJob job = getById(id);
		job.setStatus("COMPLETED");
		job.setCompletedAt(LocalDateTime.now());
		job.setExecutionDuration(computeDurationMs(job));
		return repo.save(job);
	}

	public LeadCollectionJob fail(Long id, String error) {
		LeadCollectionJob job = getById(id);
		job.setStatus("FAILED");
		job.setErrorMessage(error);
		job.setFailureReason(error);
		job.setCompletedAt(LocalDateTime.now());
		job.setExecutionDuration(computeDurationMs(job));

		int retries = job.getRetryCount() == null ? 0 : job.getRetryCount();
		int max = job.getMaxRetries() == null ? 3 : job.getMaxRetries();
		if (retries < max) {
			long backoffMinutes = (long) Math.pow(2, retries);
			job.setNextRetryTime(LocalDateTime.now().plusMinutes(backoffMinutes));
		} else {
			job.setNextRetryTime(null);
		}
		return repo.save(job);
	}

	private Long computeDurationMs(LeadCollectionJob job) {
		if (job.getStartedAt() == null) {
			return null;
		}
		return java.time.Duration.between(job.getStartedAt(), LocalDateTime.now()).toMillis();
	}

	private static final java.util.Set<String> NON_RETRYABLE_SOURCES = java.util.Set.of("OCR", "EXTENSION");

	public LeadCollectionJob retry(Long id) {
		LeadCollectionJob old = getById(id);
		if (NON_RETRYABLE_SOURCES.contains(old.getSourceType())) {
			throw new ValidationException(old.getSourceType()
					+ " jobs can't be retried (no stored input to replay) - please re-scan/re-capture instead");
		}
		if ("LINKEDIN".equals(old.getSourceType())) {
			return createLinkedInJob(old.getCollectionMode(), old.getTargetUrl(), old.getEngagementType(),
					old.getKeyword(), old.getNumberOfLeads(), "RETRY_OF_JOB_" + id, old.getDatabankId());
		}
		return createDirectoryJob(old.getSourceType(), old.getKeyword(), old.getCategory(), old.getCity(),
				old.getState(), old.getCountry(), old.getNumberOfLeads(), "RETRY_OF_JOB_" + id, old.getDatabankId());
	}

	public LeadCollectionJob autoRetry(LeadCollectionJob old) {

		if (NON_RETRYABLE_SOURCES.contains(old.getSourceType())) {
			old.setNextRetryTime(null);
			repo.save(old);
			throw new ValidationException(
					"Skipping auto-retry for " + old.getSourceType() + " job " + old.getId() + " (not replayable)");
		}

		LeadCollectionJob fresh;
		if ("LINKEDIN".equals(old.getSourceType())) {
			fresh = createLinkedInJob(old.getCollectionMode(), old.getTargetUrl(), old.getEngagementType(),
					old.getKeyword(), old.getNumberOfLeads(), "AUTO_RETRY_OF_JOB_" + old.getId(), old.getDatabankId());
		} else {
			fresh = createDirectoryJob(old.getSourceType(), old.getKeyword(), old.getCategory(), old.getCity(),
					old.getState(), old.getCountry(), old.getNumberOfLeads(), "AUTO_RETRY_OF_JOB_" + old.getId(),
					old.getDatabankId());
		}
		fresh.setRetryCount((old.getRetryCount() == null ? 0 : old.getRetryCount()) + 1);
		fresh.setMaxRetries(old.getMaxRetries());
		fresh = repo.save(fresh);

		old.setNextRetryTime(null);
		repo.save(old);
		return fresh;
	}

	public List<LeadCollectionJob> findDueForRetry(LocalDateTime now) {
		return repo.findByStatusAndNextRetryTimeLessThanEqual("FAILED", now);
	}

	public List<LeadCollectionJob> findRecurringJobs() {
		return repo.findByIsRecurringTrueAndScheduleCronIsNotNull();
	}

	public List<LeadCollectionJob> findStuckRunningJobs(LocalDateTime cutoff) {
		return repo.findByStatusAndStartedAtLessThan("RUNNING", cutoff);
	}

	public void touchLastTriggeredAt(Long id, LocalDateTime firedAt) {
		LeadCollectionJob job = getById(id);
		job.setLastTriggeredAt(firedAt);
		repo.save(job);
	}
}