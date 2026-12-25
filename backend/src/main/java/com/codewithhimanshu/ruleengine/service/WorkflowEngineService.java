package com.codewithhimanshu.ruleengine.service;

import com.codewithhimanshu.deals.entity.DealTimeline;
import com.codewithhimanshu.deals.repository.DealTimelineRepository;
import com.codewithhimanshu.deals.service.DealTimelineService;
import com.codewithhimanshu.ruleengine.entity.RuleMaster;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class WorkflowEngineService {
	private static final Logger log = LoggerFactory.getLogger(WorkflowEngineService.class);

	@Autowired
	private DealTimelineRepository timelineRepo;
	@Autowired
	private DealTimelineService timelineService;
	@Autowired
	private RuleMasterService ruleMasterService;
	@Autowired
	private WorkflowMasterService workflowService;

	public void processAllPendingEvents() {
		List<DealTimeline> pendingEvents = timelineRepo.findByWfExecFlagIsNull();

		if (pendingEvents == null || pendingEvents.isEmpty()) {
			log.debug("[WorkflowEngine] No pending events.");
			return;
		}

		log.debug("[WorkflowEngine] Processing {} pending event(s).", pendingEvents.size());

		for (DealTimeline event : pendingEvents) {
			try {
				processSingleEvent(event);
			} catch (Exception ex) {
				log.error("[WorkflowEngine] Failed to process event #{}: {}", event.getId(), ex.getMessage());
			}
		}
	}

	private void processSingleEvent(DealTimeline event) {
		String entity = event.getEntity() != null ? event.getEntity() : "deal";
		String subEntity = event.getSubEntity() != null ? event.getSubEntity() : "";
		String action = event.getAction() != null ? event.getAction() : "added";

		List<RuleMaster> matchedRules = ruleMasterService.matchRules(entity, subEntity, action);

		String rulesApplied;

		if (matchedRules == null || matchedRules.isEmpty()) {
			rulesApplied = null;
			log.debug("[WorkflowEngine] Event #{} ({}/{}/{}) -> No rules matched.", event.getId(), entity, subEntity, action);
		} else {
			StringBuilder appliedNames = new StringBuilder();

			for (RuleMaster rule : matchedRules) {
				log.debug("[WorkflowEngine] Event #{} -> Matched rule: {}", event.getId(), rule.getRuleName());

				if (rule.getWorkflowId() != null) {
					try {
						String execLog = workflowService.execute(rule.getWorkflowId(), event.getDealId(),
								rule.getRuleName());
						log.debug("{}", execLog);
					} catch (Exception ex) {
						log.error("[WorkflowEngine] Workflow exec failed for rule {}: {}", rule.getRuleName(), ex.getMessage());
					}
				}

				if (appliedNames.length() > 0)
					appliedNames.append(",");
				appliedNames.append(rule.getRuleName());
			}

			rulesApplied = appliedNames.toString();
		}

		timelineService.markProcessed(event.getId(), rulesApplied);
	}
}