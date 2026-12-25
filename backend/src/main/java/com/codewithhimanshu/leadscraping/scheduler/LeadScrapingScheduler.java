package com.codewithhimanshu.leadscraping.scheduler;

import com.codewithhimanshu.leadscraping.entity.LeadCollectionJob;
import com.codewithhimanshu.leadscraping.service.ApolloLeadScraperService;
import com.codewithhimanshu.leadscraping.service.GoogleMapsScraperService;
import com.codewithhimanshu.leadscraping.service.LeadCollectionJobService;
import com.codewithhimanshu.leadscraping.service.LinkedInScraperService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.scheduling.support.CronSequenceGenerator;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Date;
import java.util.List;

@Component
public class LeadScrapingScheduler {

	@Autowired
	private LeadCollectionJobService jobService;

	@Autowired
	private GoogleMapsScraperService googleMapsScraperService;

	@Autowired
	private ApolloLeadScraperService apolloLeadScraperService;

	@Autowired
	private LinkedInScraperService linkedInScraperService;

	private static final long STUCK_JOB_TIMEOUT_MINUTES = 30;

	@Scheduled(fixedDelayString = "${leadscraping.scheduler.retry-interval-ms:60000}")
	public void autoRetryFailedJobs() {
		List<LeadCollectionJob> due = jobService.findDueForRetry(LocalDateTime.now());
		for (LeadCollectionJob job : due) {
			try {
				LeadCollectionJob fresh = jobService.autoRetry(job);
				dispatch(fresh);
			} catch (Exception e) {
				System.err.println(
						"[LeadScrapingScheduler] auto-retry failed for job " + job.getId() + ": " + e.getMessage());
			}
		}
	}

	@Scheduled(fixedDelayString = "${leadscraping.scheduler.cron-check-interval-ms:60000}")
	public void runRecurringJobs() {
		List<LeadCollectionJob> recurring = jobService.findRecurringJobs();
		LocalDateTime now = LocalDateTime.now();
		for (LeadCollectionJob template : recurring) {
			try {
				if (isDue(template, now)) {
					LeadCollectionJob run = spawnRunFromTemplate(template, now);
					dispatch(run);
				}
			} catch (Exception e) {
				System.err.println("[LeadScrapingScheduler] recurring job " + template.getId() + " failed to fire: "
						+ e.getMessage());
			}
		}
	}

	@Scheduled(fixedDelayString = "${leadscraping.scheduler.stuck-job-check-interval-ms:300000}")
	public void reapStuckRunningJobs() {
		LocalDateTime cutoff = LocalDateTime.now().minusMinutes(STUCK_JOB_TIMEOUT_MINUTES);
		List<LeadCollectionJob> stuck = jobService.findStuckRunningJobs(cutoff);
		for (LeadCollectionJob job : stuck) {
			jobService.fail(job.getId(),
					"Job timed out after " + STUCK_JOB_TIMEOUT_MINUTES + " minutes without completing");
		}
	}

	private boolean isDue(LeadCollectionJob template, LocalDateTime now) {
		if (template.getScheduleCron() == null || template.getScheduleCron().isBlank()) {
			return false;
		}
		try {
			CronSequenceGenerator cron = new CronSequenceGenerator(template.getScheduleCron());
			LocalDateTime lastRun = template.getLastTriggeredAt() != null ? template.getLastTriggeredAt()
					: template.getCreatedAt();
			Date lastRunAsDate = Date.from(lastRun.atZone(ZoneId.systemDefault()).toInstant());
			Date nextRunAsDate = cron.next(lastRunAsDate);
			LocalDateTime nextRun = LocalDateTime.ofInstant(nextRunAsDate.toInstant(), ZoneId.systemDefault());
			return !nextRun.isAfter(now);
		} catch (IllegalArgumentException badCron) {
			System.err.println("[LeadScrapingScheduler] invalid scheduleCron on job " + template.getId() + ": "
					+ template.getScheduleCron());
			return false;
		}
	}

	private LeadCollectionJob spawnRunFromTemplate(LeadCollectionJob template, LocalDateTime firedAt) {
		LeadCollectionJob run;
		if ("LINKEDIN".equals(template.getSourceType())) {
			run = jobService.createLinkedInJob(template.getCollectionMode(), template.getTargetUrl(),
					template.getEngagementType(), template.getKeyword(), template.getNumberOfLeads(),
					"SCHEDULED_FROM_JOB_" + template.getId(), template.getDatabankId());
		} else {
			run = jobService.createDirectoryJob(template.getSourceType(), template.getKeyword(), template.getCategory(),
					template.getCity(), template.getState(), template.getCountry(), template.getNumberOfLeads(),
					"SCHEDULED_FROM_JOB_" + template.getId(), template.getDatabankId());
		}
		template.setLastTriggeredAt(firedAt);
		jobService.touchLastTriggeredAt(template.getId(), firedAt);
		return run;
	}

	private void dispatch(LeadCollectionJob job) {
		if ("LINKEDIN".equals(job.getSourceType())) {
			linkedInScraperService.trigger(job.getId());
		} else if ("APOLLO".equals(job.getSourceType())) {
			apolloLeadScraperService.run(job.getId());
		} else {

			googleMapsScraperService.run(job.getId());
		}
	}
}