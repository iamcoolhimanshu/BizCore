package com.codewithhimanshu.databank.service;

import com.codewithhimanshu.databank.entity.DataBankDocument;
import com.codewithhimanshu.databank.repository.DataBankDocumentRepository;
import com.codewithhimanshu.demo.Entity.Leads;
import com.codewithhimanshu.demo.Repository.LeadsRepository;
import com.codewithhimanshu.leadscraping.exception.ValidationException;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class DataBankConverterService {

	@Autowired
	private DataBankDocumentRepository documentRepo;

	@Autowired
	private LeadsRepository leadsRepository;

	@Autowired
	private AppUserServiceImpl appUserService;

	private Long orgId() {
		try {
			return appUserService.getLoggedInUserAccountId();
		} catch (Exception e) {
			return null;
		}
	}

	public Leads convert(Long documentId) {
		DataBankDocument doc = documentRepo.findById(documentId)
				.orElseThrow(() -> new ValidationException("DataBank document not found: " + documentId));

		if (doc.getConvertedLeadId() != null) {
			throw new ValidationException(
					"This record was already converted to a lead (lead id " + doc.getConvertedLeadId() + ")");
		}
		if ((doc.getCompanyName() == null || doc.getCompanyName().isBlank())
				&& (doc.getEmail() == null || doc.getEmail().isBlank())
				&& (doc.getPhone() == null || doc.getPhone().isBlank())) {
			throw new ValidationException("Record has no usable contact info yet - scrape full details first");
		}

		String contactName = doc.getContactName() == null ? "" : doc.getContactName().trim();
		String[] parts = contactName.split("\\s+", 2);

		Leads lead = new Leads();
		lead.setFirst_name(parts.length > 0 && !parts[0].isBlank() ? parts[0] : doc.getCompanyName());
		lead.setLast_name(parts.length > 1 ? parts[1] : "");
		lead.setLeadName(contactName.isBlank() ? doc.getCompanyName() : contactName);
		lead.setCompany(doc.getCompanyName());
		lead.setEmail(doc.getEmail());
		lead.setMobile(doc.getPhone());
		lead.setWebsite(doc.getWebsite());
		lead.setAddress(doc.getAddress());
		lead.setGeoCityName(doc.getCity());
		lead.setSource_name("DATABANK");
		lead.setStatus("CAPTURED");
		lead.setAccountId(orgId());

		Leads saved = leadsRepository.save(lead);

		doc.setConvertedLeadId(saved.getId());
		doc.setConvertedAt(LocalDateTime.now());
		documentRepo.save(doc);

		return saved;
	}
}
