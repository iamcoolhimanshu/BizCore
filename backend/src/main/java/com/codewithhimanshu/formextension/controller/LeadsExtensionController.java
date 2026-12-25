package com.codewithhimanshu.formextension.controller;

import com.codewithhimanshu.formextension.dto.ExtensionDataSaveRequest;
import com.codewithhimanshu.formextension.service.FormExtensionService;
import com.codewithhimanshu.demo.Entity.Leads;
import com.codewithhimanshu.demo.Services.LeadsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/leads-extension")
@CrossOrigin("*")
@RequiredArgsConstructor
public class LeadsExtensionController {

	private static final String MODULE = "LEADS";

	private final LeadsService leadsService;
	private final FormExtensionService extensionService;

	@PostMapping
	public ResponseEntity<Map<String, Object>> createLeadWithExtension(@RequestBody Map<String, Object> payload) {

		Map<String, String> extensionData = extractExtensionData(payload);

		Leads lead = mapToLead(payload);
		Leads saved = leadsService.Savedata(lead);

		if (!extensionData.isEmpty()) {
			extensionService.saveExtensionData(ExtensionDataSaveRequest.builder().moduleName(MODULE)
					.recordId(saved.getId().longValue()).fieldValues(extensionData).build());
		}

		Map<String, Object> response = buildLeadResponse(saved);
		response.put("extensionData", extensionData);
		return ResponseEntity.ok(response);
	}

	@PutMapping("/{id}")
	public ResponseEntity<Map<String, Object>> updateLeadWithExtension(@PathVariable Integer id,
			@RequestBody Map<String, Object> payload) {

		Map<String, String> extensionData = extractExtensionData(payload);

		Leads existing = leadsService.getdetailsbyId(id);
		if (existing == null) {
			return ResponseEntity.notFound().build();
		}

		mergeLeadFields(existing, payload);
		Leads updated = leadsService.Savedata(existing);

		if (!extensionData.isEmpty()) {
			extensionService.saveExtensionData(ExtensionDataSaveRequest.builder().moduleName(MODULE)
					.recordId(updated.getId().longValue()).fieldValues(extensionData).build());
		}

		Map<String, Object> response = buildLeadResponse(updated);
		response.put("extensionData", extensionService.getExtensionData(MODULE, updated.getId().longValue()));
		return ResponseEntity.ok(response);
	}

	@GetMapping("/{id}")
	public ResponseEntity<Map<String, Object>> getLeadWithExtension(@PathVariable Integer id) {
		Leads lead = leadsService.getdetailsbyId(id);
		if (lead == null)
			return ResponseEntity.notFound().build();

		Map<String, Object> response = buildLeadResponse(lead);
		response.put("extensionData", extensionService.getExtensionData(MODULE, lead.getId().longValue()));
		return ResponseEntity.ok(response);
	}

	@DeleteMapping("/{id}/ext")
	public ResponseEntity<Void> deleteLeadExtensionData(@PathVariable Integer id) {
		extensionService.deleteExtensionData(MODULE, id.longValue());
		return ResponseEntity.noContent().build();
	}

	@SuppressWarnings("unchecked")
	private Map<String, String> extractExtensionData(Map<String, Object> payload) {
		Map<String, String> ext = new HashMap<>();
		Object raw = payload.get("extensionData");
		if (raw instanceof Map) {
			((Map<?, ?>) raw).forEach((k, v) -> ext.put(String.valueOf(k), v != null ? String.valueOf(v) : null));
		}
		return ext;
	}

	private Leads mapToLead(Map<String, Object> p) {
		Leads l = new Leads();
		applyLeadField(l, p);
		return l;
	}

	private void mergeLeadFields(Leads lead, Map<String, Object> p) {
		applyLeadField(lead, p);
	}

	private void applyLeadField(Leads l, Map<String, Object> p) {
		if (p.containsKey("lead_name"))
			l.setLeadName(str(p, "lead_name"));
		if (p.containsKey("first_name"))
			l.setFirst_name(str(p, "first_name"));
		if (p.containsKey("middle_name"))
			l.setMiddle_name(str(p, "middle_name"));
		if (p.containsKey("last_name"))
			l.setLast_name(str(p, "last_name"));
		if (p.containsKey("company"))
			l.setCompany(str(p, "company"));
		if (p.containsKey("email"))
			l.setEmail(str(p, "email"));
		if (p.containsKey("phone"))
			l.setPhone(str(p, "phone"));
		if (p.containsKey("mobile"))
			l.setMobile(str(p, "mobile"));
		if (p.containsKey("phone1"))
			l.setPhone1(str(p, "phone1"));
		if (p.containsKey("whatsapp"))
			l.setWhatsapp(str(p, "whatsapp"));
		if (p.containsKey("status"))
			l.setStatus(str(p, "status"));
		if (p.containsKey("lead_source"))
			l.setLead_source(str(p, "lead_source"));
		if (p.containsKey("lead_owner"))
			l.setLead_owner(str(p, "lead_owner"));
		if (p.containsKey("job_title"))
			l.setJob_title(str(p, "job_title"));
		if (p.containsKey("industry"))
			l.setIndustry(str(p, "industry"));
		if (p.containsKey("website"))
			l.setWebsite(str(p, "website"));
		if (p.containsKey("address"))
			l.setAddress(str(p, "address"));
		if (p.containsKey("street"))
			l.setStreet(str(p, "street"));
		if (p.containsKey("zip_code"))
			l.setZip_code(str(p, "zip_code"));
		if (p.containsKey("state"))
			l.setState(str(p, "state"));
		if (p.containsKey("country"))
			l.setCountry(str(p, "country"));
		if (p.containsKey("currency"))
			l.setCurrency(str(p, "currency"));
		if (p.containsKey("lead_scale"))
			l.setLead_scale(str(p, "lead_scale"));
		if (p.containsKey("products"))
			l.setProducts(str(p, "products"));
		if (p.containsKey("sub_products"))
			l.setSub_products(str(p, "sub_products"));
		if (p.containsKey("salutation"))
			l.setSalutation(str(p, "salutation"));
		if (p.containsKey("gender"))
			l.setGender(str(p, "gender"));
		if (p.containsKey("lead_type"))
			l.setLead_type(str(p, "lead_type"));
		if (p.containsKey("request_type"))
			l.setRequest_type(str(p, "request_type"));
		if (p.containsKey("qualification_status"))
			l.setQualification_status(str(p, "qualification_status"));
		if (p.containsKey("qualified_by"))
			l.setQualified_by(str(p, "qualified_by"));
		if (p.containsKey("qualified_on"))
			l.setQualified_on(str(p, "qualified_on"));
		if (p.containsKey("b2c_lead_source"))
			l.setB2c_lead_source(str(p, "b2c_lead_source"));
		if (p.containsKey("intent_type"))
			l.setIntent_type(str(p, "intent_type"));
		if (p.containsKey("walk_in_flag"))
			l.setWalk_in_flag(str(p, "walk_in_flag"));
		if (p.containsKey("secondary_email"))
			l.setSecondary_email(str(p, "secondary_email"));
		if (p.containsKey("annual_revenue"))
			l.setAnnual_revenue(str(p, "annual_revenue"));
		if (p.containsKey("no_of_employees"))
			l.setNo_of_employees(str(p, "no_of_employees"));
		if (p.containsKey("market_segment"))
			l.setMarket_segment(str(p, "market_segment"));
		if (p.containsKey("fax"))
			l.setFax(str(p, "fax"));
	}

	private String str(Map<String, Object> p, String key) {
		Object v = p.get(key);
		return v != null ? String.valueOf(v) : null;
	}

	private Map<String, Object> buildLeadResponse(Leads lead) {
		Map<String, Object> r = new HashMap<>();
		r.put("id", lead.getId());
		r.put("lead_name", lead.getLeadName());
		r.put("first_name", lead.getFirst_name());
		r.put("last_name", lead.getLast_name());
		r.put("company", lead.getCompany());
		r.put("email", lead.getEmail());
		r.put("phone", lead.getPhone());
		r.put("mobile", lead.getMobile());
		r.put("status", lead.getStatus());
		r.put("lead_owner", lead.getLead_owner());
		r.put("lead_source", lead.getLead_source());
		r.put("sequenceNo", lead.getSequenceNo());
		r.put("accountId", lead.getAccountId());
		r.put("createdAt", lead.getCreatedAt());
		r.put("updatedAt", lead.getUpdatedAt());
		return r;
	}
}
