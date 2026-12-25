package com.codewithhimanshu.demo.schedular;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.codewithhimanshu.demo.Services.LoyaltySyncService;

@Component
public class LoyaltySyncScheduler {
	private static final Logger log = LoggerFactory.getLogger(LoyaltySyncScheduler.class);

	@Autowired
	private LoyaltySyncService loyaltySyncService;

	@Scheduled(cron = "0 0 2 * * *")
	public void nightlyLoyaltySync() {
		try {
			LoyaltySyncService.SyncResult result = loyaltySyncService.syncAll(null);
			log.debug("[LoyaltySyncScheduler] Done - Created: {} | Updated: {} | Skipped: {} | {}",
					result.created, result.updated, result.skipped, result.message);
		} catch (Exception ex) {
			log.error("[LoyaltySyncScheduler] Error: {}", ex.getMessage(), ex);
		}
	}
}