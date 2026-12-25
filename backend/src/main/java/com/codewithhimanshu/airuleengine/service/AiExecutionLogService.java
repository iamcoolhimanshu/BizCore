package com.codewithhimanshu.airuleengine.service;

import com.codewithhimanshu.airuleengine.entity.AiAgentStepLog;
import com.codewithhimanshu.airuleengine.entity.AiRuleExecutionLog;
import com.codewithhimanshu.airuleengine.repository.AiAgentStepLogRepository;
import com.codewithhimanshu.airuleengine.repository.AiRuleExecutionLogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AiExecutionLogService {

	@Autowired
	private AiRuleExecutionLogRepository execLogRepo;
	@Autowired
	private AiAgentStepLogRepository stepLogRepo;

	public List<AiRuleExecutionLog> getAll() {
		return execLogRepo.findAll();
	}

	public List<AiRuleExecutionLog> getByRule(Long rid) {
		return execLogRepo.findByRuleIdOrderByCreatedAtDesc(rid);
	}

	public List<AiRuleExecutionLog> getByEntity(String type, Long entityId) {
		return execLogRepo.findByEntityTypeAndEntityIdOrderByCreatedAtDesc(type, entityId);
	}

	public AiRuleExecutionLog getById(Long id) {
		return execLogRepo.findById(id).orElseThrow(() -> new RuntimeException("Log not found: " + id));
	}

	public AiRuleExecutionLog startExecution(Long ruleId, String entityType, Long entityId, Long workflowId) {
		AiRuleExecutionLog log = AiRuleExecutionLog.builder().ruleId(ruleId).entityType(entityType).entityId(entityId)
				.workflowId(workflowId).executionStatus("PENDING").executionStartedAt(LocalDateTime.now())
				.stepsExecuted(0).build();
		return execLogRepo.save(log);
	}

	public AiRuleExecutionLog markSuccess(Long logId, String summary, int stepsExecuted) {
		AiRuleExecutionLog log = getById(logId);
		log.setExecutionStatus("SUCCESS");
		log.setExecutionCompletedAt(LocalDateTime.now());
		log.setSummaryOutput(summary);
		log.setStepsExecuted(stepsExecuted);
		return execLogRepo.save(log);
	}

	public AiRuleExecutionLog markFailed(Long logId, String reason) {
		AiRuleExecutionLog log = getById(logId);
		log.setExecutionStatus("FAILED");
		log.setExecutionCompletedAt(LocalDateTime.now());
		log.setFailureReason(reason);
		return execLogRepo.save(log);
	}

	public AiRuleExecutionLog markSkipped(Long logId, String reason) {
		AiRuleExecutionLog log = getById(logId);
		log.setExecutionStatus("SKIPPED");
		log.setExecutionCompletedAt(LocalDateTime.now());
		log.setFailureReason(reason);
		return execLogRepo.save(log);
	}

	public AiAgentStepLog logStep(Long execLogId, int seq, String stepType, Long agentId, String input, String output,
			String status) {
		AiAgentStepLog step = AiAgentStepLog.builder().executionLogId(execLogId).seqNo(seq).stepType(stepType)
				.agentId(agentId).inputSnapshot(input).outputSnapshot(output).status(status).build();
		return stepLogRepo.save(step);
	}

	public List<AiAgentStepLog> getStepsByExecLog(Long execLogId) {
		return stepLogRepo.findByExecutionLogIdOrderBySeqNo(execLogId);
	}

	public Map<String, Long> getStats() {
		Map<String, Long> s = new HashMap<>();
		s.put("total", execLogRepo.count());
		s.put("success", execLogRepo.countByExecutionStatus("SUCCESS"));
		s.put("failed", execLogRepo.countByExecutionStatus("FAILED"));
		s.put("pending", execLogRepo.countByExecutionStatus("PENDING"));
		s.put("skipped", execLogRepo.countByExecutionStatus("SKIPPED"));
		return s;
	}
}
