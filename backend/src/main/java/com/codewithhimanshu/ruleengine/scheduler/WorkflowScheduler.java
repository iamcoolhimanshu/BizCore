package com.codewithhimanshu.ruleengine.scheduler;

import com.codewithhimanshu.ruleengine.service.WorkflowEngineService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class WorkflowScheduler {
    private static final Logger log = LoggerFactory.getLogger(WorkflowScheduler.class);

    @Autowired
    private WorkflowEngineService engineService;

    @Scheduled(fixedDelay = 300_000, initialDelay = 30_000)
    public void runWorkflowEngine() {
        try {
            engineService.processAllPendingEvents();
        } catch (Exception ex) {
            log.error("[WorkflowScheduler] Error: {}", ex.getMessage(), ex);
        }
    }
}
