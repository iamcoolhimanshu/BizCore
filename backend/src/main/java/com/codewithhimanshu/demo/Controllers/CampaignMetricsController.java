package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.CampaignMetrics;
import com.codewithhimanshu.demo.Services.CampaignMetricsService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/Campaign/{campaignId}/metrics")
@CrossOrigin("*")
@RequiredArgsConstructor
public class CampaignMetricsController {

	private final CampaignMetricsService service;

	@GetMapping("")
	public CampaignMetrics getMetrics(@PathVariable Integer campaignId) {
		return service.getOrCreate(campaignId);
	}

	@PostMapping("/event")
	public CampaignMetrics recordEvent(@PathVariable Integer campaignId, @RequestParam String event) {
		return service.recordEvent(campaignId, event);
	}

	@PutMapping("/bulk")
	public CampaignMetrics updateBulk(@PathVariable Integer campaignId, @RequestBody Map<String, Object> data) {
		return service.updateBulk(campaignId, data);
	}
}