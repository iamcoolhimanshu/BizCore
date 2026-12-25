package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.deals.entity.DealTimeline;
import com.codewithhimanshu.deals.repository.DealTimelineRepository;
import com.codewithhimanshu.demo.Entity.DealBant;
import com.codewithhimanshu.demo.Entity.Deals;
import com.codewithhimanshu.demo.Repository.DealBantRepository;
import com.codewithhimanshu.demo.Services.AdvancedFilterService;
import com.codewithhimanshu.demo.Services.DealsService;
import com.codewithhimanshu.demo.Services.SavedFilterService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@RestController
@RequestMapping("/deals")
@CrossOrigin(origins = "*")
public class DealsController {

	@Autowired
	private DealsService dealsService;

	@Autowired
	private DealBantRepository dealBantRepository;

	@Autowired
	private DealTimelineRepository dealTimelineRepository;

	@Autowired
	private AdvancedFilterService advancedFilterService;
	@Autowired
	private SavedFilterService savedFilterService;

	@PostMapping("/save")
	public ResponseEntity<Deals> save(@RequestBody Deals data) {
		Deals saved = dealsService.Savedata(data);
		return ResponseEntity.ok(saved);
	}

	@GetMapping("/getall")
	public ResponseEntity<List<Deals>> getAll() {
		return ResponseEntity.ok(dealsService.getdetails());
	}

	@GetMapping("/get/{id}")
	public ResponseEntity<Deals> getById(@PathVariable Integer id) {
		return ResponseEntity.ok(dealsService.getdetailsbyId(id));
	}

	@GetMapping("/getall/account/{accountId}")
	public ResponseEntity<List<Deals>> getByAccount(@PathVariable Long accountId) {
		return ResponseEntity.ok(dealsService.getByAccountId(accountId));
	}

	@PutMapping("/update/{id}")
	public ResponseEntity<Deals> update(@RequestBody Deals data, @PathVariable Integer id) {
		return ResponseEntity.ok(dealsService.update(data, id));
	}

	@DeleteMapping("/delete/{id}")
	public ResponseEntity<String> delete(@PathVariable Integer id) {
		dealsService.delete_by_id(id);
		return ResponseEntity.ok("Deal deleted successfully with id: " + id);
	}

	@GetMapping("/{dealId}/bants")
	public ResponseEntity<List<DealBant>> getBants(@PathVariable Integer dealId) {
		return ResponseEntity.ok(dealBantRepository.findByDealId(dealId));
	}

	@PostMapping("/{dealId}/bants/{bantKey}")
	public ResponseEntity<DealBant> saveBant(@PathVariable Integer dealId, @PathVariable String bantKey,
			@RequestBody DealBant bant) {
		DealBant existing = dealBantRepository.findByDealIdAndBantKey(dealId, bantKey).orElse(new DealBant());
		existing.setDealId(dealId);
		existing.setBantKey(bantKey);
		if (bant.getBudget_confirmed() != null)
			existing.setBudget_confirmed(bant.getBudget_confirmed());
		if (bant.getBudget_amount() != null)
			existing.setBudget_amount(bant.getBudget_amount());
		if (bant.getBudget_range() != null)
			existing.setBudget_range(bant.getBudget_range());
		if (bant.getBudget_source() != null)
			existing.setBudget_source(bant.getBudget_source());
		if (bant.getBudget_notes() != null)
			existing.setBudget_notes(bant.getBudget_notes());
		if (bant.getDecision_maker() != null)
			existing.setDecision_maker(bant.getDecision_maker());
		if (bant.getDecision_maker_title() != null)
			existing.setDecision_maker_title(bant.getDecision_maker_title());
		if (bant.getAuthority_level() != null)
			existing.setAuthority_level(bant.getAuthority_level());
		if (bant.getAuthority_engaged() != null)
			existing.setAuthority_engaged(bant.getAuthority_engaged());
		if (bant.getAuthority_notes() != null)
			existing.setAuthority_notes(bant.getAuthority_notes());
		if (bant.getPain_point() != null)
			existing.setPain_point(bant.getPain_point());
		if (bant.getNeed_urgency() != null)
			existing.setNeed_urgency(bant.getNeed_urgency());
		if (bant.getNeed_fit() != null)
			existing.setNeed_fit(bant.getNeed_fit());
		if (bant.getNeed_score() != null)
			existing.setNeed_score(bant.getNeed_score());
		if (bant.getNeed_notes() != null)
			existing.setNeed_notes(bant.getNeed_notes());
		if (bant.getExpected_close() != null)
			existing.setExpected_close(bant.getExpected_close());
		if (bant.getPurchase_timeline() != null)
			existing.setPurchase_timeline(bant.getPurchase_timeline());
		if (bant.getImplementation_date() != null)
			existing.setImplementation_date(bant.getImplementation_date());
		if (bant.getTimeline_risk() != null)
			existing.setTimeline_risk(bant.getTimeline_risk());
		if (bant.getTimeline_notes() != null)
			existing.setTimeline_notes(bant.getTimeline_notes());
		return ResponseEntity.ok(dealBantRepository.save(existing));
	}

	@PostMapping("/bulk-upload")
	public ResponseEntity<Map<String, Object>> bulkUpload(@RequestParam("file") MultipartFile file) {

		Map<String, Object> result = new HashMap<>();
		List<String> errors = new ArrayList<>();
		int successCount = 0;
		int failedCount = 0;

		try {
			String filename = file.getOriginalFilename() != null ? file.getOriginalFilename().toLowerCase() : "";

			if (!filename.endsWith(".csv")) {
				result.put("error", "Server-side bulk upload only supports CSV. "
						+ "XLSX files are handled automatically by the browser.");
				return ResponseEntity.badRequest().body(result);
			}

			if (file.isEmpty()) {
				result.put("error", "File is empty.");
				return ResponseEntity.badRequest().body(result);
			}

			// ── Parse CSV ─────────────────────────────────────────────────────────────
			List<Map<String, String>> rows = new ArrayList<>();
			BufferedReader reader = new BufferedReader(
					new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8));

			String headerLine = reader.readLine();
			if (headerLine == null || headerLine.trim().isEmpty()) {
				result.put("error", "File has no header row.");
				return ResponseEntity.badRequest().body(result);
			}

			// Strip UTF-8 BOM if present
			if (headerLine.startsWith("\uFEFF")) {
				headerLine = headerLine.substring(1);
			}

			String[] headers = headerLine.split(",", -1);
			for (int i = 0; i < headers.length; i++) {
				headers[i] = headers[i].trim().replace("\"", "").toLowerCase();
			}

			String line;
			int lineNum = 2;
			while ((line = reader.readLine()) != null) {
				if (line.trim().isEmpty()) {
					lineNum++;
					continue;
				}
				String[] vals = line.split(",", -1);
				Map<String, String> row = new HashMap<>();
				for (int i = 0; i < headers.length; i++) {
					String val = i < vals.length ? vals[i].trim().replace("\"", "") : "";
					row.put(headers[i], val);
				}
				rows.add(row);
				lineNum++;
			}
			reader.close();

			if (rows.isEmpty()) {
				result.put("error", "No data rows found in file.");
				return ResponseEntity.badRequest().body(result);
			}

			if (rows.size() > 500) {
				result.put("error", "Maximum 500 rows per upload. File has " + rows.size() + " rows.");
				return ResponseEntity.badRequest().body(result);
			}

			// ── Save each row ─────────────────────────────────────────────────────────
			for (int i = 0; i < rows.size(); i++) {
				Map<String, String> row = rows.get(i);
				String dealName = row.getOrDefault("deal_name", "").trim();

				if (dealName.isEmpty()) {
					failedCount++;
					errors.add("Row " + (i + 2) + ": deal_name is required");
					continue;
				}

				try {
					Deals deal = new Deals();
					deal.setDeal_name(dealName);
					deal.setDeal_owner(notBlankOr(row.get("deal_owner"), "Pre-Sales"));
					deal.setCompany_name(row.getOrDefault("company_name", ""));
					deal.setContact_name(row.getOrDefault("contact_name", ""));

					String amtStr = row.getOrDefault("amount", "0").trim();
					try {
						deal.setAmount(Double.parseDouble(amtStr));
					} catch (NumberFormatException e) {
						deal.setAmount(0);
					}

					deal.setStage(notBlankOr(row.get("stage"), "Lead gen by Pre-Sales"));
					deal.setClosing_date(row.getOrDefault("closing_date", ""));
					deal.setPipline(notBlankOr(row.get("pipline"), notBlankOr(row.get("pipeline"), "Key Account")));
					deal.setLead_source(notBlankOr(row.get("lead_source"), "-None-"));
					deal.setLead_scale(notBlankOr(row.get("lead_scale"), "Not Entered"));
					deal.setCurrency(notBlankOr(row.get("currency"), "INR"));
					deal.setProduct(row.getOrDefault("product", ""));
					deal.setQuantity(row.getOrDefault("quantity", ""));
					deal.setPer_unit_cost(row.getOrDefault("per_unit_cost", ""));
					deal.setCampaign_source(row.getOrDefault("campaign_source", ""));
					deal.setDescription(row.getOrDefault("description", ""));
					deal.setPriority(row.getOrDefault("priority", ""));
					deal.setManager(row.getOrDefault("manager", ""));
					deal.setSap_customer_code(row.getOrDefault("sap_customer_code", ""));
					deal.setDealer_assigned(row.getOrDefault("dealer_assigned", ""));
					deal.setSecondary_contacts(row.getOrDefault("secondary_contacts", ""));
					deal.setExchange_rate(java.math.BigDecimal.ONE);
					deal.setCurrency_source("DEFAULT");

					Deals saved = dealsService.Savedata(deal);

					// Log timeline event
					DealTimeline event = DealTimeline.builder().dealId(saved.getId()).type("deal_created")
							.title("Deal Created")
							.description("Deal \"" + saved.getDeal_name() + "\" created via bulk upload.")
							.performedBy(saved.getDeal_owner()).occurredAt(LocalDateTime.now()).entity("deal")
							.action("CREATE").build();
					dealTimelineRepository.save(event);

					successCount++;

				} catch (Exception e) {
					failedCount++;
					errors.add("Row " + (i + 2) + " (" + dealName + "): " + e.getMessage());
				}
			}

		} catch (Exception e) {
			result.put("error", "Failed to process file: " + e.getMessage());
			return ResponseEntity.status(500).body(result);
		}

		result.put("success", successCount);
		result.put("failed", failedCount);
		result.put("errors", errors);
		result.put("total", successCount + failedCount);
		return ResponseEntity.ok(result);
	}

	private String notBlankOr(String val, String fallback) {
		return (val != null && !val.trim().isEmpty()) ? val.trim() : (fallback != null ? fallback : "");
	}

	@PostMapping("/filter")
	public ResponseEntity<List<com.codewithhimanshu.demo.Entity.Deals>> advancedFilter(
			@RequestBody com.codewithhimanshu.demo.Entity.FilterRequest filterRequest) {

		List<com.codewithhimanshu.demo.Entity.Deals> result = advancedFilterService.filter(filterRequest,
				com.codewithhimanshu.demo.Entity.Deals.class, null);
		return ResponseEntity.ok(result);
	}

	@GetMapping("/saved-filters")
	public ResponseEntity<List<com.codewithhimanshu.demo.Entity.SavedFilter>> getDealSavedFilters() {
		return ResponseEntity.ok(savedFilterService.getAll("DEAL"));
	}

	@PostMapping("/saved-filters")
	public ResponseEntity<com.codewithhimanshu.demo.Entity.SavedFilter> createDealSavedFilter(
			@RequestBody com.codewithhimanshu.demo.Entity.SavedFilter filter) {
		filter.setModule("DEAL");
		return ResponseEntity.ok(savedFilterService.create(filter));
	}

	@PutMapping("/saved-filters/{id}")
	public ResponseEntity<com.codewithhimanshu.demo.Entity.SavedFilter> updateDealSavedFilter(@PathVariable Integer id,
			@RequestBody com.codewithhimanshu.demo.Entity.SavedFilter filter) {
		return ResponseEntity.ok(savedFilterService.update(id, filter));
	}

	@DeleteMapping("/saved-filters/{id}")
	public ResponseEntity<Map<String, Object>> deleteDealSavedFilter(@PathVariable Integer id) {
		savedFilterService.delete(id);
		return ResponseEntity.ok(Map.of("deleted", id));
	}

	@PatchMapping("/{id}/ai-summary")
	public ResponseEntity<?> saveAiSummary(@PathVariable Integer id, @RequestBody Map<String, String> body) {
		try {
			Deals deal = dealsService.getdetailsbyId(id);
			if (deal == null) {
				return ResponseEntity.notFound().build();
			}

			if (body.containsKey("ai_summary")) {
				deal.setAi_summary(body.get("ai_summary"));
			}

			if (body.containsKey("ai_summarized_at")) {
				try {
					deal.setAi_summarized_at(
							LocalDateTime.parse(body.get("ai_summarized_at"), DateTimeFormatter.ISO_DATE_TIME));
				} catch (Exception ignored) {
					deal.setAi_summarized_at(LocalDateTime.now());
				}
			}

			Deals saved = dealsService.Savedata(deal);
			Map<String, Object> result = new HashMap<>();
			result.put("success", true);
			result.put("ai_summarized_at", saved.getAi_summarized_at());
			return ResponseEntity.ok(result);

		} catch (Exception e) {
			Map<String, String> err = new HashMap<>();
			err.put("error", e.getMessage());
			return ResponseEntity.status(500).body(err);
		}
	}

	@PostMapping(value = "/bulk-upload", consumes = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE)
	public ResponseEntity<Map<String, Object>> bulkUploadDeals(@RequestParam("file") MultipartFile file) {
		Map<String, Object> result = new HashMap<>();
		if (file == null || file.isEmpty()) {
			result.put("success", false);
			result.put("error", "No file uploaded");
			return ResponseEntity.badRequest().body(result);
		}

		String fileName = file.getOriginalFilename() != null ? file.getOriginalFilename() : "";
		String lower = fileName.toLowerCase();
		int successCount = 0;
		int failedCount = 0;
		List<String> errors = new ArrayList<>();

		try {
			List<Map<String, String>> rows = new ArrayList<>();
			if (lower.endsWith(".csv")) {
				rows = parseCsv(file.getInputStream());
			} else if (lower.endsWith(".xlsx")) {
				rows = parseExcel(file.getInputStream());
			} else {
				result.put("success", false);
				result.put("error", "Only CSV and XLSX files are supported");
				return ResponseEntity.badRequest().body(result);
			}

			for (int i = 0; i < rows.size(); i++) {
				Map<String, String> row = rows.get(i);
				String dealName = getVal(row, "deal_name", "dealname", "name", "deal_title", "title");
				if (dealName == null || dealName.trim().isEmpty()) {
					failedCount++;
					errors.add("Row " + (i + 1) + ": Missing deal_name");
					continue;
				}

				try {
					Deals deal = new Deals();
					deal.setDeal_name(dealName.trim());
					deal.setDeal_owner(getValDef(row, "Admin", "deal_owner", "owner"));
					deal.setCompany_name(getVal(row, "company_name", "companyname", "company", "account_name"));
					deal.setContact_name(getVal(row, "contact_name", "contactname", "contact"));
					deal.setStage(getValDef(row, "New / Inquiry", "stage", "current_stage_name", "deal_stage"));
					deal.setLead_source(getVal(row, "lead_source", "source", "leadsource"));
					deal.setPriority(getVal(row, "priority", "priority_level"));
					deal.setPipline(getValDef(row, "Standard Pipeline", "pipline", "pipeline"));
					deal.setCurrency(getValDef(row, "INR", "currency", "currency_code"));
					deal.setClosing_date(getVal(row, "closing_date", "closingdate", "close_date"));
					deal.setExpected_closing_date(getVal(row, "expected_closing_date", "expectedclosingdate"));
					deal.setDescription(getVal(row, "description", "notes", "remark"));
					deal.setProduct(getVal(row, "product", "product_name"));
					deal.setQuantity(getVal(row, "quantity", "qty"));
					deal.setPer_unit_cost(getVal(row, "per_unit_cost", "unit_cost", "price"));
					deal.setContact_email(getVal(row, "email", "contact_email", "email_address"));
					deal.setContact_phone(getVal(row, "phone", "contact_phone", "phone_number"));
					deal.setAddress_city(getVal(row, "city", "address_city"));
					deal.setAddress_state(getVal(row, "state", "address_state"));
					deal.setAddress_country(getVal(row, "country", "address_country"));

					String amtStr = getVal(row, "amount", "deal_amount", "deal_value", "value");
					if (amtStr != null) {
						try {
							deal.setAmount(Double.parseDouble(amtStr.replaceAll("[^0-9.]", "").trim()));
						} catch (Exception ignore) {}
					}

					Deals saved = dealsService.Savedata(deal);
					if (dealTimelineRepository != null) {
						try {
							dealTimelineRepository.save(DealTimeline.builder()
									.dealId(saved.getId())
									.type("DEAL_CREATED")
									.title("Deal Created")
									.description("Deal \"" + saved.getDeal_name() + "\" created via bulk import.")
									.performedBy(saved.getDeal_owner())
									.occurredAt(LocalDateTime.now())
									.build());
						} catch (Exception ignore) {}
					}
					successCount++;
				} catch (Exception ex) {
					failedCount++;
					errors.add("Row " + (i + 1) + " (" + dealName + "): " + ex.getMessage());
				}
			}

			result.put("success", true);
			result.put("totalRecords", rows.size());
			result.put("successRecords", successCount);
			result.put("failedRecords", failedCount);
			result.put("errors", errors);
			result.put("message", "Processed " + rows.size() + " records. Successfully saved: " + successCount + ", Failed: " + failedCount);
			return ResponseEntity.ok(result);

		} catch (Exception e) {
			result.put("success", false);
			result.put("error", "Error parsing file: " + e.getMessage());
			return ResponseEntity.status(500).body(result);
		}
	}

	@PostMapping("/bulk")
	public ResponseEntity<Map<String, Object>> bulkCreateDeals(@RequestBody List<Deals> deals) {
		Map<String, Object> result = new HashMap<>();
		int successCount = 0;
		int failedCount = 0;
		for (Deals deal : deals) {
			try {
				Deals saved = dealsService.Savedata(deal);
				if (dealTimelineRepository != null) {
					try {
						dealTimelineRepository.save(DealTimeline.builder()
								.dealId(saved.getId())
								.type("DEAL_CREATED")
								.title("Deal Created")
								.description("Deal \"" + saved.getDeal_name() + "\" created via bulk intake.")
								.performedBy(saved.getDeal_owner())
								.occurredAt(LocalDateTime.now())
								.build());
					} catch (Exception ignore) {}
				}
				successCount++;
			} catch (Exception e) {
				failedCount++;
			}
		}
		result.put("success", true);
		result.put("totalRecords", deals.size());
		result.put("successRecords", successCount);
		result.put("failedRecords", failedCount);
		return ResponseEntity.ok(result);
	}

	private List<Map<String, String>> parseCsv(java.io.InputStream is) throws Exception {
		List<Map<String, String>> list = new ArrayList<>();
		try (BufferedReader reader = new BufferedReader(new InputStreamReader(is, StandardCharsets.UTF_8))) {
			String headerLine = reader.readLine();
			if (headerLine == null) return list;
			String[] headers = parseCsvLine(headerLine);
			for (int i = 0; i < headers.length; i++) {
				headers[i] = headers[i].trim().toLowerCase().replaceAll("[^a-z0-9_]", "_");
			}
			String line;
			while ((line = reader.readLine()) != null) {
				if (line.trim().isEmpty()) continue;
				String[] cols = parseCsvLine(line);
				Map<String, String> row = new HashMap<>();
				for (int i = 0; i < headers.length && i < cols.length; i++) {
					row.put(headers[i], cols[i].trim());
				}
				list.add(row);
			}
		}
		return list;
	}

	private String[] parseCsvLine(String line) {
		List<String> tokens = new ArrayList<>();
		StringBuilder sb = new StringBuilder();
		boolean inQuotes = false;
		for (int i = 0; i < line.length(); i++) {
			char c = line.charAt(i);
			if (c == '"') {
				inQuotes = !inQuotes;
			} else if (c == ',' && !inQuotes) {
				tokens.add(sb.toString().trim());
				sb.setLength(0);
			} else {
				sb.append(c);
			}
		}
		tokens.add(sb.toString().trim());
		return tokens.toArray(new String[0]);
	}

	private List<Map<String, String>> parseExcel(java.io.InputStream is) throws Exception {
		List<Map<String, String>> list = new ArrayList<>();
		try (org.apache.poi.ss.usermodel.Workbook workbook = org.apache.poi.ss.usermodel.WorkbookFactory.create(is)) {
			org.apache.poi.ss.usermodel.Sheet sheet = workbook.getSheetAt(0);
			if (sheet == null) return list;
			Iterator<org.apache.poi.ss.usermodel.Row> rowIter = sheet.iterator();
			if (!rowIter.hasNext()) return list;
			org.apache.poi.ss.usermodel.Row headerRow = rowIter.next();
			List<String> headers = new ArrayList<>();
			for (org.apache.poi.ss.usermodel.Cell cell : headerRow) {
				String val = cell.getStringCellValue() != null ? cell.getStringCellValue().trim().toLowerCase().replaceAll("[^a-z0-9_]", "_") : "";
				headers.add(val);
			}
			org.apache.poi.ss.usermodel.DataFormatter formatter = new org.apache.poi.ss.usermodel.DataFormatter();
			while (rowIter.hasNext()) {
				org.apache.poi.ss.usermodel.Row r = rowIter.next();
				Map<String, String> row = new HashMap<>();
				boolean hasData = false;
				for (int i = 0; i < headers.size(); i++) {
					org.apache.poi.ss.usermodel.Cell cell = r.getCell(i);
					String val = cell != null ? formatter.formatCellValue(cell).trim() : "";
					if (!val.isEmpty()) hasData = true;
					row.put(headers.get(i), val);
				}
				if (hasData) list.add(row);
			}
		}
		return list;
	}

	private String getVal(Map<String, String> map, String... keys) {
		for (String k : keys) {
			if (map.containsKey(k) && map.get(k) != null && !map.get(k).trim().isEmpty()) {
				return map.get(k).trim();
			}
		}
		return null;
	}

	private String getValDef(Map<String, String> map, String def, String... keys) {
		String v = getVal(map, keys);
		return v != null ? v : def;
	}
}