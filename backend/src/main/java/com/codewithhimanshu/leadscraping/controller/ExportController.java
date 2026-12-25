package com.codewithhimanshu.leadscraping.controller;

import com.codewithhimanshu.leadscraping.entity.ExportHistory;
import com.codewithhimanshu.leadscraping.entity.LeadMaster;
import com.codewithhimanshu.leadscraping.service.ExportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.util.List;

@RestController
@RequestMapping("/leadscraping/export")
@CrossOrigin("*")
public class ExportController {

	@Autowired
	private ExportService exportService;

	@GetMapping("/csv")
	public ResponseEntity<byte[]> csv(@RequestParam(required = false) List<Long> ids,
			@RequestParam(required = false) String status) {
		List<LeadMaster> leads = exportService.resolveLeads(ids, status);
		byte[] data = exportService.exportCsv(leads);
		return ResponseEntity.ok().header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=leads-export.csv")
				.contentType(MediaType.parseMediaType("text/csv")).body(data);
	}

	@GetMapping("/excel")
	public ResponseEntity<byte[]> excel(@RequestParam(required = false) List<Long> ids,
			@RequestParam(required = false) String status) {
		List<LeadMaster> leads = exportService.resolveLeads(ids, status);
		byte[] data = exportService.exportExcel(leads);
		return ResponseEntity.ok().header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=leads-export.xlsx")
				.contentType(
						MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
				.body(data);
	}

	@GetMapping("/json")
	public ResponseEntity<byte[]> json(@RequestParam(required = false) List<Long> ids,
			@RequestParam(required = false) String status) {
		List<LeadMaster> leads = exportService.resolveLeads(ids, status);
		byte[] data = exportService.exportJson(leads).getBytes(StandardCharsets.UTF_8);
		return ResponseEntity.ok().header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=leads-export.json")
				.contentType(MediaType.APPLICATION_JSON).body(data);
	}

	@GetMapping("/history")
	public List<ExportHistory> history() {
		return exportService.getHistory();
	}
}