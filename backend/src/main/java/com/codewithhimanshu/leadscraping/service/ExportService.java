package com.codewithhimanshu.leadscraping.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.codewithhimanshu.leadscraping.entity.ExportHistory;
import com.codewithhimanshu.leadscraping.entity.LeadMaster;
import com.codewithhimanshu.leadscraping.repository.ExportHistoryRepository;
import com.codewithhimanshu.leadscraping.repository.LeadMasterRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVPrinter;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.io.ByteArrayOutputStream;
import java.io.OutputStreamWriter;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class ExportService {

	private static final String[] COLUMNS = { "id", "companyName", "contactName", "email", "phone", "website",
			"industry", "city", "state", "country", "leadScore", "status", "verified", "sourceType" };

	@Autowired
	private LeadMasterRepository leadMasterRepo;

	@Autowired
	private ExportHistoryRepository historyRepo;

	@Autowired
	private LeadAuditLogService auditLogService;

	@Autowired
	private AppUserServiceImpl appUserService;

	@Value("${export.hubspot.api.key:}")
	private String hubspotApiKey;

	@Value("${export.salesforce.instance.url:}")
	private String salesforceInstanceUrl;

	@Value("${export.salesforce.access.token:}")
	private String salesforceAccessToken;

	private final RestTemplate restTemplate = new RestTemplate();
	private final ObjectMapper objectMapper = new ObjectMapper();

	private Long orgId() {
		try {
			return appUserService.getLoggedInUserAccountId();
		} catch (Exception e) {
			return null;
		}
	}

	public List<LeadMaster> resolveLeads(List<Long> ids, String statusFilter) {
		if (ids != null && !ids.isEmpty()) {
			return leadMasterRepo.findAllById(ids);
		}
		Long org = orgId();
		List<LeadMaster> all = org != null ? leadMasterRepo.findByOrgIdOrderByCreatedAtDesc(org)
				: leadMasterRepo.findAll();
		if (statusFilter == null || statusFilter.isBlank() || "ALL".equalsIgnoreCase(statusFilter)) {
			return all;
		}
		return all.stream().filter(l -> statusFilter.equalsIgnoreCase(l.getStatus())).toList();
	}

	public byte[] exportCsv(List<LeadMaster> leads) {
		try (ByteArrayOutputStream out = new ByteArrayOutputStream();
				OutputStreamWriter writer = new OutputStreamWriter(out, StandardCharsets.UTF_8);
				CSVPrinter printer = new CSVPrinter(writer, CSVFormat.DEFAULT.builder().setHeader(COLUMNS).build())) {

			for (LeadMaster l : leads) {
				printer.printRecord(l.getId(), l.getCompanyName(), l.getContactName(), l.getEmail(), l.getPhone(),
						l.getWebsite(), l.getIndustry(), l.getCity(), l.getState(), l.getCountry(), l.getLeadScore(),
						l.getStatus(), l.getVerified(), l.getSourceType());
			}
			printer.flush();
			recordHistory("CSV", leads.size(), "SUCCESS", null);
			return out.toByteArray();
		} catch (Exception e) {
			recordHistory("CSV", leads.size(), "FAILED", e.getMessage());
			throw new RuntimeException("CSV export failed: " + e.getMessage(), e);
		}
	}

	public byte[] exportExcel(List<LeadMaster> leads) {
		try (XSSFWorkbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
			Sheet sheet = workbook.createSheet("Leads");
			Row header = sheet.createRow(0);
			for (int c = 0; c < COLUMNS.length; c++) {
				header.createCell(c).setCellValue(COLUMNS[c]);
			}
			int rowIdx = 1;
			for (LeadMaster l : leads) {
				Row row = sheet.createRow(rowIdx++);
				row.createCell(0).setCellValue(l.getId());
				row.createCell(1).setCellValue(nullSafe(l.getCompanyName()));
				row.createCell(2).setCellValue(nullSafe(l.getContactName()));
				row.createCell(3).setCellValue(nullSafe(l.getEmail()));
				row.createCell(4).setCellValue(nullSafe(l.getPhone()));
				row.createCell(5).setCellValue(nullSafe(l.getWebsite()));
				row.createCell(6).setCellValue(nullSafe(l.getIndustry()));
				row.createCell(7).setCellValue(nullSafe(l.getCity()));
				row.createCell(8).setCellValue(nullSafe(l.getState()));
				row.createCell(9).setCellValue(nullSafe(l.getCountry()));
				row.createCell(10).setCellValue(l.getLeadScore() == null ? 0 : l.getLeadScore());
				row.createCell(11).setCellValue(nullSafe(l.getStatus()));
				row.createCell(12).setCellValue(Boolean.TRUE.equals(l.getVerified()));
				row.createCell(13).setCellValue(nullSafe(l.getSourceType()));
			}
			for (int c = 0; c < COLUMNS.length; c++) {
				sheet.autoSizeColumn(c);
			}
			workbook.write(out);
			recordHistory("EXCEL", leads.size(), "SUCCESS", null);
			return out.toByteArray();
		} catch (Exception e) {
			recordHistory("EXCEL", leads.size(), "FAILED", e.getMessage());
			throw new RuntimeException("Excel export failed: " + e.getMessage(), e);
		}
	}

	public String exportJson(List<LeadMaster> leads) {
		try {
			String json = objectMapper.writerWithDefaultPrettyPrinter().writeValueAsString(leads);
			recordHistory("JSON", leads.size(), "SUCCESS", null);
			return json;
		} catch (Exception e) {
			recordHistory("JSON", leads.size(), "FAILED", e.getMessage());
			throw new RuntimeException("JSON export failed: " + e.getMessage(), e);
		}
	}

	public Map<String, Object> exportToHubSpot(List<LeadMaster> leads) {
		if (hubspotApiKey == null || hubspotApiKey.isBlank()) {
			recordHistory("HUBSPOT", leads.size(), "FAILED", "export.hubspot.api.key is not configured");
			throw new RuntimeException("HubSpot export is not configured (export.hubspot.api.key)");
		}
		try {
			List<Map<String, Object>> inputs = new ArrayList<>();
			for (LeadMaster l : leads) {
				String[] nameParts = splitName(l.getContactName());
				Map<String, Object> properties = new LinkedHashMap<>();
				properties.put("email", l.getEmail());
				properties.put("firstname", nameParts[0]);
				properties.put("lastname", nameParts[1]);
				properties.put("company", l.getCompanyName());
				properties.put("phone", l.getPhone());
				properties.put("website", l.getWebsite());
				inputs.add(Map.of("properties", properties));
			}

			HttpHeaders headers = new HttpHeaders();
			headers.setBearerAuth(hubspotApiKey);
			headers.set("Content-Type", "application/json");
			Map<String, Object> payload = Map.of("inputs", inputs);

			restTemplate.exchange("https://api.hubapi.com/crm/v3/objects/contacts/batch/create", HttpMethod.POST,
					new HttpEntity<>(payload, headers), Map.class);

			recordHistory("HUBSPOT", leads.size(), "SUCCESS", null);
			return Map.of("status", "SUCCESS", "recordCount", leads.size());
		} catch (Exception e) {
			recordHistory("HUBSPOT", leads.size(), "FAILED", e.getMessage());
			throw new RuntimeException("HubSpot export failed: " + e.getMessage(), e);
		}
	}

	public Map<String, Object> exportToSalesforce(List<LeadMaster> leads) {
		if (salesforceInstanceUrl == null || salesforceInstanceUrl.isBlank() || salesforceAccessToken == null
				|| salesforceAccessToken.isBlank()) {
			recordHistory("SALESFORCE", leads.size(), "FAILED",
					"Salesforce instance URL / access token not configured");
			throw new RuntimeException(
					"Salesforce export is not configured (export.salesforce.instance.url / export.salesforce.access.token)");
		}
		if (leads.size() > 200) {
			throw new RuntimeException(
					"Salesforce composite export supports at most 200 records per call; split the batch");
		}
		try {
			List<Map<String, Object>> records = new ArrayList<>();
			for (LeadMaster l : leads) {
				String[] nameParts = splitName(l.getContactName());
				Map<String, Object> record = new LinkedHashMap<>();
				record.put("attributes", Map.of("type", "Lead"));
				record.put("FirstName", nameParts[0]);
				record.put("LastName",
						nameParts[1].isBlank() ? (l.getCompanyName() == null ? "Unknown" : l.getCompanyName())
								: nameParts[1]);
				record.put("Company", l.getCompanyName() == null ? "Unknown" : l.getCompanyName());
				record.put("Email", l.getEmail());
				record.put("Phone", l.getPhone());
				record.put("Website", l.getWebsite());
				records.add(record);
			}

			HttpHeaders headers = new HttpHeaders();
			headers.setBearerAuth(salesforceAccessToken);
			headers.set("Content-Type", "application/json");
			Map<String, Object> payload = Map.of("allOrNone", false, "records", records);

			String url = salesforceInstanceUrl + "/services/data/v59.0/composite/sobjects";
			restTemplate.exchange(url, HttpMethod.POST, new HttpEntity<>(payload, headers), Object.class);

			recordHistory("SALESFORCE", leads.size(), "SUCCESS", null);
			return Map.of("status", "SUCCESS", "recordCount", leads.size());
		} catch (Exception e) {
			recordHistory("SALESFORCE", leads.size(), "FAILED", e.getMessage());
			throw new RuntimeException("Salesforce export failed: " + e.getMessage(), e);
		}
	}

	private void recordHistory(String type, int count, String status, String error) {
		ExportHistory h = new ExportHistory();
		h.setExportType(type);
		h.setExportedBy(orgId());
		h.setOrgId(orgId());
		h.setRecordCount(count);
		h.setStatus(status);
		h.setErrorMessage(error);
		h.setExportedAt(LocalDateTime.now());
		historyRepo.save(h);
		auditLogService.log(null, "EXPORT_GENERATED", null,
				"type=" + type + ", count=" + count + ", status=" + status);
	}

	public List<ExportHistory> getHistory() {
		Long org = orgId();
		return org != null ? historyRepo.findByOrgIdOrderByCreatedAtDesc(org) : historyRepo.findAll();
	}

	private String nullSafe(String s) {
		return s == null ? "" : s;
	}

	private String[] splitName(String contactName) {
		String name = contactName == null ? "" : contactName.trim();
		String[] parts = name.split("\\s+", 2);
		return new String[] { parts.length > 0 ? parts[0] : "", parts.length > 1 ? parts[1] : "" };
	}
}