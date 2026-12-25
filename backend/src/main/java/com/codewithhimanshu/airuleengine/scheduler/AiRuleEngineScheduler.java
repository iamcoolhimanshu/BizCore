package com.codewithhimanshu.airuleengine.scheduler;

import com.codewithhimanshu.airuleengine.service.AiRuleEngineService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
public class AiRuleEngineScheduler {
	private static final Logger log = LoggerFactory.getLogger(AiRuleEngineScheduler.class);

	@Autowired
	private AiRuleEngineService engineService;

	@Scheduled(fixedDelay = 300_000, initialDelay = 60_000)
	public void runAiRuleEngine() {
		try {
			Map<String, Object> result = engineService.runAllActiveRules();
			log.debug("[AIRuleScheduler] Done -> {}", result);
		} catch (Exception ex) {
			log.error("[AIRuleScheduler] Error: {}", ex.getMessage());
		}
	}
}
