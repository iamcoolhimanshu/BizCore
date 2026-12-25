package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Services.LoyaltySyncService;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/loyalty/sync")
@CrossOrigin("*")
public class LoyaltySyncController {

	@Autowired
	private LoyaltySyncService loyaltySyncService;
	@Autowired
	private AppUserServiceImpl appUserService;

	@PostMapping("")
	public ResponseEntity<Map<String, Object>> syncForAccount() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return runSync(accountId);
	}

	/**
	 * Trigger sync for ALL accounts — for scheduled/admin use.
	 */
	@PostMapping("/all")
	public ResponseEntity<Map<String, Object>> syncAll() {
		return runSync(null);
	}

	/* ── Internal ──────────────────────────────────────────────────────────── */
	private ResponseEntity<Map<String, Object>> runSync(Long accountId) {
		long start = System.currentTimeMillis();
		Map<String, Object> response = new LinkedHashMap<>();
		try {
			LoyaltySyncService.SyncResult result = loyaltySyncService.syncAll(accountId);
			long elapsed = System.currentTimeMillis() - start;
			response.put("success", true);
			response.put("message", result.message);
			response.put("created", result.created);
			response.put("updated", result.updated);
			response.put("skipped", result.skipped);
			response.put("syncedAt", LocalDateTime.now().toString());
			response.put("elapsedMs", elapsed);
			return ResponseEntity.ok(response);
		} catch (Exception ex) {
			response.put("success", false);
			response.put("message", "Sync failed: " + ex.getMessage());
			return ResponseEntity.status(500).body(response);
		}
	}
}