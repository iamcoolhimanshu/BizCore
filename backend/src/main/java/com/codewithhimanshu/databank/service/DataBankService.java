package com.codewithhimanshu.databank.service;

import com.codewithhimanshu.databank.entity.DataBankDocument;
import com.codewithhimanshu.databank.entity.DataBankMaster;
import com.codewithhimanshu.databank.repository.DataBankDocumentRepository;
import com.codewithhimanshu.databank.repository.DataBankMasterRepository;
import com.codewithhimanshu.exceptions.ResourceNotFoundException;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class DataBankService {

	@Autowired
	private DataBankMasterRepository masterRepo;

	@Autowired
	private DataBankDocumentRepository documentRepo;

	@Autowired
	private DataBankScraperService scraperService;

	@Autowired
	private JsonStorageService jsonStorageService;

	@Autowired
	private AppUserServiceImpl appUserService;

	private Long orgId() {
		try {
			return appUserService.getLoggedInUserAccountId();
		} catch (Exception e) {
			return null;
		}
	}

	public List<DataBankMaster> getAll() {
		Long org = orgId();
		return org != null ? masterRepo.findByOrgIdOrderByCreatedAtDesc(org) : masterRepo.findAll();
	}

	public DataBankMaster getById(Long id) {
		return masterRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("DataBank not found: " + id));
	}

	public List<DataBankDocument> getDocuments(Long databankId) {

		getById(databankId);
		return documentRepo.findByDatabankIdOrderByIdAsc(databankId);
	}

	@Transactional
	public DataBankMaster create(String databankName, String name, String description, String source, String keyword,
			String category, String city, String state, String country, Integer numberOfLeads) {

		DataBankMaster master = new DataBankMaster();
		master.setDatabankName(databankName != null && !databankName.isBlank() ? databankName
				: buildDefaultName(keyword, category, city));
		master.setName(name);
		master.setDescription(description);
		master.setSource(source == null || source.isBlank() ? "GOOGLE_MAPS" : source);
		master.setKeyword(keyword);
		master.setCategory(category);
		master.setCity(city);
		master.setState(state);
		master.setCountry(country);
		master.setStatus("CREATING");
		master.setOrgId(orgId());
		master = masterRepo.save(master);

		try {
			int wanted = numberOfLeads == null ? 50 : numberOfLeads;
			List<DataBankDocument> docs = scraperService.searchCompanies(keyword, category, city, state, country,
					wanted);
			for (DataBankDocument doc : docs) {
				doc.setDatabankId(master.getId());
				doc.setDocumentName(doc.getCompanyName());
			}
			documentRepo.saveAll(docs);

			master.setTotalRecords(docs.size());
			master.setStatus("READY");
			master.setJsonFilePath(jsonStorageService.writeDataBankJson(category, master.getDatabankName(),
					buildSnapshot(master, docs)));
		} catch (Exception e) {
			master.setStatus("FAILED");
			master.setErrorMessage(e.getMessage());
		}

		return masterRepo.save(master);
	}

	@Transactional
	public DataBankMaster prepare(String databankName, String name, String description, String source, String keyword,
			String category, String city, String state, String country) {
		DataBankMaster master = new DataBankMaster();
		master.setDatabankName(databankName != null && !databankName.isBlank() ? databankName
				: buildDefaultName(keyword, category, city));
		master.setName(name);
		master.setDescription(description);
		master.setSource(source == null || source.isBlank() ? "GOOGLE_MAPS" : source);
		master.setKeyword(keyword);
		master.setCategory(category);
		master.setCity(city);
		master.setState(state);
		master.setCountry(country);
		master.setTotalRecords(0);
		master.setStatus("READY");
		master.setOrgId(orgId());
		master = masterRepo.save(master);
		master.setJsonFilePath(jsonStorageService.writeDataBankJson(master.getCategory(), master.getDatabankName(),
				buildSnapshot(master, new ArrayList<>())));
		return masterRepo.save(master);
	}

	@Transactional
	public DataBankMaster findOrPrepareForJob(String source, String keyword, String category, String city, String state,
			String country) {
		Long org = orgId();
		List<DataBankMaster> candidates = org != null ? masterRepo.findByOrgIdOrderByCreatedAtDesc(org)
				: masterRepo.findAll();

		if ("EXTENSION".equals(source)) {
			return prepare(buildExtensionDatabankName(keyword, category, city), null, null, source, keyword, category,
					city, state, country);
		}

		for (DataBankMaster m : candidates) {
			if (java.util.Objects.equals(m.getSource(), source) && java.util.Objects.equals(m.getKeyword(), keyword)
					&& java.util.Objects.equals(m.getCity(), city)
					&& (m.getTotalRecords() == null || m.getTotalRecords() == 0)) {
				return m;
			}
		}
		return prepare(null, null, null, source, keyword, category, city, state, country);
	}

	@Transactional
	public void appendDocuments(Long databankId, List<DataBankDocument> docs) {
		if (docs == null || docs.isEmpty()) {
			return;
		}
		DataBankMaster master = getById(databankId);
		for (DataBankDocument doc : docs) {
			doc.setDatabankId(databankId);
			if (doc.getDocumentName() == null || doc.getDocumentName().isBlank()) {
				doc.setDocumentName(doc.getCompanyName());
			}
		}
		documentRepo.saveAll(docs);
		refreshSnapshot(databankId);
	}

	@Transactional
	public void delete(Long id) {
		getById(id);
		documentRepo.deleteByDatabankId(id);
		masterRepo.deleteById(id);
	}

	public DataBankMaster refreshSnapshot(Long id) {
		DataBankMaster master = getById(id);
		List<DataBankDocument> docs = documentRepo.findByDatabankIdOrderByIdAsc(id);
		master.setTotalRecords(docs.size());
		master.setJsonFilePath(jsonStorageService.writeDataBankJson(master.getCategory(), master.getDatabankName(),
				buildSnapshot(master, docs)));
		return masterRepo.save(master);
	}

	private String buildDefaultName(String keyword, String category, String city) {
		StringBuilder sb = new StringBuilder();
		if (keyword != null && !keyword.isBlank())
			sb.append(keyword);
		if (category != null && !category.isBlank())
			sb.append(sb.length() > 0 ? " - " : "").append(category);
		if (city != null && !city.isBlank())
			sb.append(sb.length() > 0 ? " - " : "").append(city);
		return sb.length() > 0 ? sb.toString() : "Untitled DataBank";
	}

	/**
	 * Builds a distinct name per extension scrape, e.g. "Restaurants - Mumbai -
	 * Browser Extension" or, if no keyword/category/city was captured, falls back
	 * to "Browser Extension Leads - <timestamp>" so every new scraping session
	 * still gets its own folder instead of all runs sharing one generic "Browser
	 * Extension Leads" databank.
	 */
	private String buildExtensionDatabankName(String keyword, String category, String city) {
		StringBuilder sb = new StringBuilder();
		if (keyword != null && !keyword.isBlank())
			sb.append(keyword);
		if (category != null && !category.isBlank())
			sb.append(sb.length() > 0 ? " - " : "").append(category);
		if (city != null && !city.isBlank())
			sb.append(sb.length() > 0 ? " - " : "").append(city);
		if (sb.length() > 0) {
			sb.append(" - Browser Extension");
			return sb.toString();
		}
		String timestamp = java.time.LocalDateTime.now()
				.format(java.time.format.DateTimeFormatter.ofPattern("dd MMM, hh:mm a"));
		return "Browser Extension Leads - " + timestamp;
	}

	private Map<String, Object> buildSnapshot(DataBankMaster master, List<DataBankDocument> docs) {
		Map<String, Object> snapshot = new LinkedHashMap<>();
		snapshot.put("databankName", master.getDatabankName());
		snapshot.put("source", master.getSource());
		snapshot.put("keyword", master.getKeyword());
		snapshot.put("category", master.getCategory());
		snapshot.put("city", master.getCity());
		snapshot.put("totalRecords", docs.size());
		List<Map<String, Object>> companies = new ArrayList<>();
		for (DataBankDocument d : docs) {
			Map<String, Object> c = new LinkedHashMap<>();
			c.put("companyName", d.getCompanyName());
			c.put("city", d.getCity());
			c.put("email", d.getEmail());
			c.put("website", d.getWebsite());
			c.put("phone", d.getPhone());
			c.put("address", d.getAddress());
			c.put("scraped", d.getScraped());
			companies.add(c);
		}
		snapshot.put("companies", companies);
		return snapshot;
	}
}