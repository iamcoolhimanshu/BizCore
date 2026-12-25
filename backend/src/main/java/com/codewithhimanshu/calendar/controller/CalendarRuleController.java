package com.codewithhimanshu.calendar.controller;

import com.codewithhimanshu.calendar.entity.Holiday;
import com.codewithhimanshu.calendar.entity.RuleExecutionLog;
import com.codewithhimanshu.calendar.entity.SendingRule;
import com.codewithhimanshu.calendar.service.CalendarRuleService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/calendar")
@CrossOrigin("*")
@RequiredArgsConstructor
public class CalendarRuleController {

	private final CalendarRuleService service;

	// ── Holidays ──────────────────────────────────────────────────────────────

	@PostMapping("/holidays")
	public Holiday createHoliday(@RequestBody Holiday holiday) {
		return service.saveHoliday(holiday);
	}

	@PostMapping("/holidays/import")
	public List<Holiday> importHolidays(@RequestBody List<Holiday> holidays) {
		return service.importHolidays(holidays);
	}

	@GetMapping("/holidays")
	public List<Holiday> getHolidays() {
		return service.getAllHolidays();
	}

	@GetMapping("/holidays/{id}")
	public Holiday getHoliday(@PathVariable Integer id) {
		return service.getHolidayById(id);
	}

	/** FIX: was missing from frontend — now exposed for edit modal */
	@PutMapping("/holidays/{id}")
	public Holiday updateHoliday(@PathVariable Integer id, @RequestBody Holiday holiday) {
		return service.updateHoliday(id, holiday);
	}

	@DeleteMapping("/holidays/{id}")
	public void deleteHoliday(@PathVariable Integer id) {
		service.deleteHoliday(id);
	}

	// ── Sending Rules ─────────────────────────────────────────────────────────

	@PostMapping("/rules")
	public SendingRule createRule(@RequestBody SendingRule rule) {
		return service.saveRule(rule);
	}

	@GetMapping("/rules")
	public List<SendingRule> getRules() {
		return service.getAllRules();
	}

	@GetMapping("/rules/{id}")
	public SendingRule getRule(@PathVariable Integer id) {
		return service.getRuleById(id);
	}

	/** FIX: was missing from frontend — now exposed for edit modal */
	@PutMapping("/rules/{id}")
	public SendingRule updateRule(@PathVariable Integer id, @RequestBody SendingRule rule) {
		return service.updateRule(id, rule);
	}

	@DeleteMapping("/rules/{id}")
	public void deleteRule(@PathVariable Integer id) {
		service.deleteRule(id);
	}

	// ── Compliance Check ──────────────────────────────────────────────────────

	@GetMapping("/check-send")
	public Map<String, Object> checkSend(@RequestParam String channel,
			@RequestParam(required = false) Integer companyId,
			@RequestParam(required = false) Long locationId,
			@RequestParam(required = false) String timezone,
			@RequestParam(required = false) String testDateTime) {
		return service.checkSendDetailed(channel, companyId, locationId, timezone, testDateTime);
	}

	@GetMapping("/resolved-timezone")
	public Map<String, Object> getResolvedTimezone(@RequestParam(required = false) Long locationId) {
		return service.getResolvedTimezoneInfo(locationId);
	}

	// ── Rule Execution Logs ───────────────────────────────────────────────────

	/** NEW: Returns the audit log of all deferred/adjusted sends */
	@GetMapping("/execution-logs")
	public List<RuleExecutionLog> getExecutionLogs() {
		return service.getExecutionLogs();
	}
}