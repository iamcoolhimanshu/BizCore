package com.codewithhimanshu.databank.service;

import com.codewithhimanshu.databank.entity.DataBankDocument;
import com.codewithhimanshu.databank.entity.DataBankMaster;
import com.codewithhimanshu.databank.repository.DataBankDocumentRepository;
import com.codewithhimanshu.exceptions.ResourceNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class DataBankDocumentService {

	@Autowired
	private DataBankDocumentRepository documentRepo;

	@Autowired
	private DataBankService databankService;

	@Autowired
	private DataBankScraperService scraperService;

	@Autowired
	private JsonStorageService jsonStorageService;

	public DataBankDocument getById(Long id) {
		return documentRepo.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("DataBank document not found: " + id));
	}

	public DataBankDocument scrape(Long documentId) {
		DataBankDocument doc = getById(documentId);
		DataBankMaster master = databankService.getById(doc.getDatabankId());

		Map<String, Object> full = scraperService.scrapeFullDetails(doc);

		doc.setPhone((String) full.get("phone"));
		doc.setWebsite((String) full.get("website"));
		Object city = full.get("city");
		if (city != null) {
			doc.setCity((String) city);
		}
		doc.setJsonData(jsonStorageService.toJson(full));
		doc.setScraped(true);
		doc.setUpdatedAt(LocalDateTime.now());
		DataBankDocument saved = documentRepo.save(doc);

		jsonStorageService.writeCompanyJson(master.getCategory(), master.getId(), saved.getId(), full);
		databankService.refreshSnapshot(master.getId());

		return saved;
	}

	/**
	 * Scrape full details (phone, website, hours, rating, etc.) for every
	 * not-yet-scraped document in a DataBank in one shot. Used by the "Scrape All"
	 * button so a user can pull a company list from Google Maps and then fetch full
	 * contact details for the whole batch without opening each record individually.
	 * Uses the official Google Places Details API (same as the single-document
	 * scrape), so no ToS-violating screen-scraping is involved - only publicly
	 * listed business info Google exposes through its API (business phone/website,
	 * not private personal numbers).
	 */
	public Map<String, Object> scrapeAll(Long databankId) {
		DataBankMaster master = databankService.getById(databankId);
		List<DataBankDocument> docs = documentRepo.findByDatabankIdOrderByIdAsc(databankId);

		List<DataBankDocument> scrapedNow = new ArrayList<>();
		List<String> failures = new ArrayList<>();

		for (DataBankDocument doc : docs) {
			if (Boolean.TRUE.equals(doc.getScraped())) {
				continue;
			}
			try {
				Map<String, Object> full = scraperService.scrapeFullDetails(doc);
				doc.setPhone((String) full.get("phone"));
				doc.setWebsite((String) full.get("website"));
				Object city = full.get("city");
				if (city != null) {
					doc.setCity((String) city);
				}
				doc.setJsonData(jsonStorageService.toJson(full));
				doc.setScraped(true);
				doc.setUpdatedAt(LocalDateTime.now());
				DataBankDocument saved = documentRepo.save(doc);
				jsonStorageService.writeCompanyJson(master.getCategory(), master.getId(), saved.getId(), full);
				scrapedNow.add(saved);
			} catch (Exception e) {
				failures.add((doc.getCompanyName() != null ? doc.getCompanyName() : ("#" + doc.getId())) + ": "
						+ e.getMessage());
			}
		}

		databankService.refreshSnapshot(databankId);

		return Map.of("databankId", databankId, "totalDocuments", docs.size(), "scrapedNow", scrapedNow.size(),
				"alreadyScraped", docs.size() - scrapedNow.size() - failures.size(), "failed", failures.size(),
				"failures", failures);
	}

	public DataBankDocument update(Long documentId, DataBankDocument in) {
		DataBankDocument doc = getById(documentId);
		if (in.getCompanyName() != null)
			doc.setCompanyName(in.getCompanyName());
		if (in.getContactName() != null)
			doc.setContactName(in.getContactName());
		if (in.getEmail() != null)
			doc.setEmail(in.getEmail());
		if (in.getPhone() != null)
			doc.setPhone(in.getPhone());
		if (in.getWebsite() != null)
			doc.setWebsite(in.getWebsite());
		if (in.getCity() != null)
			doc.setCity(in.getCity());
		if (in.getAddress() != null)
			doc.setAddress(in.getAddress());
		DataBankDocument saved = documentRepo.save(doc);
		databankService.refreshSnapshot(saved.getDatabankId());
		return saved;
	}
}