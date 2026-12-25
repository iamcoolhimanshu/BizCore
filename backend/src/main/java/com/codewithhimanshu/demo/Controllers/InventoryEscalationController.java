package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.InventoryEscalation;
import com.codewithhimanshu.demo.Entity.StockRecommendation;
import com.codewithhimanshu.demo.Repository.InventoryEscalationRepository;
import com.codewithhimanshu.demo.Repository.StockRecommendationRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/inventory")
@CrossOrigin("*")
public class InventoryEscalationController {

	@Autowired private InventoryEscalationRepository escalationRepo;
	@Autowired private StockRecommendationRepository recommendationRepo;
	@Autowired private AppUserServiceImpl appUserService;

	private Long accountId() { return appUserService.getLoggedInUserAccountId(); }
	private Long userId()    { return appUserService.getLoggedInUserId(); }

	@GetMapping("/escalations")
	public List<InventoryEscalation> getOpenEscalations() {
		return escalationRepo.findOpenByAccountOrderBySeverity(accountId());
	}

	@GetMapping("/escalations/all")
	public List<InventoryEscalation> getAllEscalations() {
		return escalationRepo.findByAccountIdOrderByCreatedAtDesc(accountId());
	}

	@GetMapping("/escalations/type/{type}")
	public List<InventoryEscalation> getByType(@PathVariable String type) {
		return escalationRepo.findByAccountIdAndEscalationTypeAndStatus(accountId(), type, "OPEN");
	}

	@GetMapping("/escalations/inventory/{inventoryId}")
	public List<InventoryEscalation> getByInventory(@PathVariable Long inventoryId) {
		return escalationRepo.findByInventoryIdOrderByCreatedAtDesc(inventoryId);
	}

	@PostMapping("/escalations/{id}/acknowledge")
	public ResponseEntity<InventoryEscalation> acknowledge(
			@PathVariable Long id,
			@RequestBody(required = false) Map<String, Object> body) {
		InventoryEscalation esc = escalationRepo.findById(id)
				.orElseThrow(() -> new RuntimeException("Escalation not found: " + id));
		if (!"OPEN".equals(esc.getStatus()))
			throw new RuntimeException("Only OPEN escalations can be acknowledged.");
		esc.setStatus("ACKNOWLEDGED");
		esc.setAcknowledgedBy(userId());
		esc.setAcknowledgedAt(LocalDateTime.now());
		return ResponseEntity.ok(escalationRepo.save(esc));
	}

	@PostMapping("/escalations/{id}/resolve")
	public ResponseEntity<InventoryEscalation> resolve(
			@PathVariable Long id,
			@RequestBody(required = false) Map<String, Object> body) {
		InventoryEscalation esc = escalationRepo.findById(id)
				.orElseThrow(() -> new RuntimeException("Escalation not found: " + id));
		if ("RESOLVED".equals(esc.getStatus()))
			throw new RuntimeException("Already resolved.");
		esc.setStatus("RESOLVED");
		esc.setResolvedBy(userId());
		esc.setResolvedAt(LocalDateTime.now());
		if (body != null && body.containsKey("note"))
			esc.setResolutionNote(body.get("note").toString());
		return ResponseEntity.ok(escalationRepo.save(esc));
	}

	// ── Recommendations ───────────────────────────────────────────────────────

	@GetMapping("/recommendations")
	public List<StockRecommendation> getOpenRecommendations() {
		return recommendationRepo.findOpenByAccount(accountId());
	}

	@GetMapping("/recommendations/all")
	public List<StockRecommendation> getAllRecommendations() {
		return recommendationRepo.findByAccountIdOrderByCreatedAtDesc(accountId());
	}

	@PostMapping("/recommendations/{id}/action")
	public ResponseEntity<StockRecommendation> actionRecommendation(
			@PathVariable Long id,
			@RequestBody(required = false) Map<String, Object> body) {
		StockRecommendation rec = recommendationRepo.findById(id)
				.orElseThrow(() -> new RuntimeException("Recommendation not found: " + id));
		rec.setStatus("ACTIONED");
		rec.setActionedBy(userId());
		rec.setActionedAt(LocalDateTime.now());
		if (body != null && body.containsKey("poId")) {
			rec.setPoId(Long.parseLong(body.get("poId").toString()));
			rec.setStatus("AUTO_PO_CREATED");
		}
		return ResponseEntity.ok(recommendationRepo.save(rec));
	}

	@PostMapping("/recommendations/{id}/dismiss")
	public ResponseEntity<StockRecommendation> dismissRecommendation(@PathVariable Long id) {
		StockRecommendation rec = recommendationRepo.findById(id)
				.orElseThrow(() -> new RuntimeException("Recommendation not found: " + id));
		rec.setStatus("DISMISSED");
		rec.setActionedBy(userId());
		rec.setActionedAt(LocalDateTime.now());
		return ResponseEntity.ok(recommendationRepo.save(rec));
	}


	@GetMapping("/escalations/summary")
	public Map<String, Object> getEscalationSummary() {
		Long acc = accountId();

		// All non-resolved (OPEN + ACKNOWLEDGED) for live counts
		List<InventoryEscalation> active = escalationRepo.findByAccountIdOrderByCreatedAtDesc(acc)
				.stream()
				.filter(e -> !"RESOLVED".equals(e.getStatus()))
				.collect(java.util.stream.Collectors.toList());

		long critical   = active.stream().filter(e -> "CRITICAL".equals(e.getSeverity())).count();
		long high       = active.stream().filter(e -> "HIGH".equals(e.getSeverity())).count();
		long medium     = active.stream().filter(e -> "MEDIUM".equals(e.getSeverity())).count();
		long lowStock   = active.stream().filter(e -> "LOW_STOCK".equals(e.getEscalationType())).count();
		long expiry     = active.stream().filter(e -> e.getEscalationType() != null
		                   && e.getEscalationType().startsWith("EXPIRY")).count();
		long deadStock  = active.stream().filter(e -> "DEAD_STOCK".equals(e.getEscalationType())).count();
		long openRecs   = recommendationRepo.findOpenByAccount(acc).size();

		// Resolved today
		LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
		long resolvedToday = escalationRepo.findByAccountIdOrderByCreatedAtDesc(acc)
				.stream()
				.filter(e -> "RESOLVED".equals(e.getStatus())
				          && e.getResolvedAt() != null
				          && e.getResolvedAt().isAfter(startOfDay))
				.count();

		// Ack rate = acknowledged / (open + acknowledged) * 100
		long open         = active.stream().filter(e -> "OPEN".equals(e.getStatus())).count();
		long acknowledged = active.stream().filter(e -> "ACKNOWLEDGED".equals(e.getStatus())).count();
		long total        = open + acknowledged;
		long ackRate      = total > 0 ? Math.round((acknowledged * 100.0) / total) : 0;

		Map<String, Object> result = new HashMap<>();
		result.put("total",               total);
		result.put("critical",            critical);
		result.put("high",                high);
		result.put("medium",              medium);
		result.put("lowStock",            lowStock);
		result.put("expiryAlerts",        expiry);
		result.put("deadStock",           deadStock);
		result.put("openRecommendations", openRecs);
		result.put("resolvedToday",       resolvedToday);
		result.put("ackRate",             ackRate);
		return result;
	}
}