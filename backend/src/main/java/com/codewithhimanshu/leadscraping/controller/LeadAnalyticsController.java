package com.codewithhimanshu.leadscraping.controller;

import com.codewithhimanshu.leadscraping.service.LeadAnalyticsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/leadscraping/analytics")
@CrossOrigin("*")
public class LeadAnalyticsController {

	@Autowired
	private LeadAnalyticsService service;

	@GetMapping("/dashboard")
	public Map<String, Object> dashboard() {
		return service.getDashboard();
	}
}
