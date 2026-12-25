package com.codewithhimanshu.airuleengine.controller;

import com.codewithhimanshu.airuleengine.entity.AiAgentStepLog;
import com.codewithhimanshu.airuleengine.entity.AiRuleExecutionLog;
import com.codewithhimanshu.airuleengine.service.AiExecutionLogService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/ai-rule-engine/logs")
@CrossOrigin("*")
public class AiExecutionLogController {

	@Autowired
	private AiExecutionLogService service;

	@GetMapping
	public List<AiRuleExecutionLog> getAll() {
		return service.getAll();
	}

	@GetMapping("/stats")
	public Map<String, Long> getStats() {
		return service.getStats();
	}

	@GetMapping("/{id}")
	public AiRuleExecutionLog getById(@PathVariable Long id) {
		return service.getById(id);
	}

	@GetMapping("/{id}/steps")
	public List<AiAgentStepLog> getSteps(@PathVariable Long id) {
		return service.getStepsByExecLog(id);
	}

	@GetMapping("/rule/{ruleId}")
	public List<AiRuleExecutionLog> getByRule(@PathVariable Long ruleId) {
		return service.getByRule(ruleId);
	}

	@GetMapping("/entity/{type}/{entityId}")
	public List<AiRuleExecutionLog> getByEntity(@PathVariable String type, @PathVariable Long entityId) {
		return service.getByEntity(type, entityId);
	}
}
