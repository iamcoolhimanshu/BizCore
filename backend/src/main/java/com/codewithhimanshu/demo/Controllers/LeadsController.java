package com.codewithhimanshu.demo.Controllers;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Iterator;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.io.BufferedReader;
import java.io.File;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;

import javax.mail.MessagingException;
import javax.mail.internet.MimeMessage;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.beans.factory.annotation.Autowired;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.codewithhimanshu.demo.Entity.*;
import com.codewithhimanshu.demo.Services.LeadsService;
import com.codewithhimanshu.demo.Services.SavedFilterService;
import com.codewithhimanshu.demo.Services.AdvancedFilterService;
import com.codewithhimanshu.demo.Services.DealsService;
import com.codewithhimanshu.demo.Services.ContactService;
import com.codewithhimanshu.demo.Services.LeadAttachmentService;
import com.codewithhimanshu.demo.Repository.*;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;

@RequestMapping(value = "/Leads")
@CrossOrigin("*")
@RestController
public class LeadsController {

	@Autowired
	private LeadsService Service;
	@Autowired
	private DealsService dealsService;
	@Autowired
	private DealsRepository dealsRepository;
	@Autowired
	private ContactRepository contactRepository;
	@Autowired
	private ContactService contactService;
	@Autowired
	private CompanyRepository companyRepository;
	@Autowired
	private AppUserServiceImpl appUserService;
	@Autowired
	private LeadNoteRepository leadNoteRepository;
	@Autowired(required = false)
	private com.codewithhimanshu.customer.service.CustomerService customerService;
	@Autowired
	private LeadProductRepository leadProductRepository;
	@Autowired
	private LeadBantRepository leadBantRepository;
	@Autowired
	private LeadTimelineRepository leadTimelineRepository;

	@Autowired
	private AdvancedFilterService advancedFilterService;
	@Autowired
	private SavedFilterService savedFilterService;

	@Value("${projectPath}")
	private String projectPath;

	private String now() {
		return LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm"));
	}

	private LeadTimeline makeEvent(Integer leadId, String eventType, String description, String performedBy,
			String oldVal, String newVal) {
		LeadTimeline e = new LeadTimeline();
		e.setLeadId(leadId);
		e.setEvent_type(eventType);
		e.setDescription(description);
		e.setPerformed_by(performedBy != null ? performedBy : "System");
		e.setOld_value(oldVal);
		e.setNew_value(newVal);
		e.setCreated_at(now());
		return e;
	}

	@PostMapping("")
	public Leads Savedata(@RequestBody Leads data) {
		Leads saved = Service.Savedata(data);
		leadTimelineRepository.save(makeEvent(saved.getId(), "lead_created",
				"Lead \"" + saved.getLeadName() + "\" was created.", saved.getLead_owner(), null, null));
		if (saved.getStatus() != null && !saved.getStatus().isEmpty()) {
			leadTimelineRepository.save(makeEvent(saved.getId(), "status_changed",
					"Status set to \"" + saved.getStatus() + "\"", saved.getLead_owner(), null, saved.getStatus()));
		}
		return saved;
	}

	@PutMapping("/{id}")
	public Leads update(@RequestBody Leads data, @PathVariable Integer id) {
		Leads old = null;
		try {
			old = Service.getdetailsbyId(id);
		} catch (Exception ignored) {
		}
		String oldStatus = old != null ? old.getStatus() : null;
		Leads updated = Service.update(data, id);
		leadTimelineRepository
				.save(makeEvent(id, "lead_updated", "Lead details were updated.", updated.getLead_owner(), null, null));
		if (updated.getStatus() != null && !updated.getStatus().equals(oldStatus)) {
			leadTimelineRepository
					.save(makeEvent(id, "status_changed",
							"Status changed from \"" + (oldStatus != null ? oldStatus : "—") + "\" to \""
									+ updated.getStatus() + "\"",
							updated.getLead_owner(), oldStatus, updated.getStatus()));
		}
		return updated;
	}

	@GetMapping("")
	public List<Leads> getdetails() {
		return Service.getdetails();
	}

	@GetMapping("/{id}")
	public Leads getdetailsbyId(@PathVariable Integer id) {
		return Service.getdetailsbyId(id);
	}

	@DeleteMapping("/{id}")
	public void delete_by_id(@PathVariable Integer id) {
		Service.delete_by_id(id);
	}

	@GetMapping("/{leadId}/notes")
	public List<LeadNote> getNotes(@PathVariable Integer leadId) {
		return leadNoteRepository.findByLeadIdOrderByIdDesc(leadId);
	}

	@PostMapping("/{leadId}/notes")
	public LeadNote addNote(@PathVariable Integer leadId, @RequestBody LeadNote note) {
		note.setLeadId(leadId);
		if (note.getCreated_at() == null || note.getCreated_at().isEmpty())
			note.setCreated_at(now());
		LeadNote saved = leadNoteRepository.save(note);
		leadTimelineRepository.save(makeEvent(leadId, "note_added", "Note added: \""
				+ (note.getText() != null ? note.getText().substring(0, Math.min(60, note.getText().length())) : "")
				+ "\"", null, null, null));
		return saved;
	}

	@DeleteMapping("/{leadId}/notes/{noteId}")
	public void deleteNote(@PathVariable Integer leadId, @PathVariable Integer noteId) {
		leadNoteRepository.deleteById(noteId);
	}

	@GetMapping("/{leadId}/products")
	public List<LeadProduct> getProducts(@PathVariable Integer leadId) {
		return leadProductRepository.findByLeadId(leadId);
	}

	@PostMapping("/{leadId}/products")
	public LeadProduct addProduct(@PathVariable Integer leadId, @RequestBody LeadProduct product) {
		product.setLeadId(leadId);
		if (product.getAdded_at() == null || product.getAdded_at().isEmpty())
			product.setAdded_at(now());
		LeadProduct saved = leadProductRepository.save(product);
		leadTimelineRepository.save(makeEvent(leadId, "product_added",
				"Product \"" + product.getProduct_name() + "\" was added.", null, null, null));
		return saved;
	}

	@DeleteMapping("/{leadId}/products/{productId}")
	public void deleteProduct(@PathVariable Integer leadId, @PathVariable Integer productId) {
		leadProductRepository.deleteById(productId);
	}

	@GetMapping("/{leadId}/bant")
	public List<LeadBant> getBant(@PathVariable Integer leadId) {
		return leadBantRepository.findByLeadId(leadId);
	}

	@PostMapping("/{leadId}/bant/{bantKey}")
	public LeadBant saveBant(@PathVariable Integer leadId, @PathVariable String bantKey, @RequestBody LeadBant bant) {
		LeadBant existing = leadBantRepository.findByLeadIdAndBantKey(leadId, bantKey).orElse(new LeadBant());
		existing.setLeadId(leadId);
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
		LeadBant saved = leadBantRepository.save(existing);
		leadTimelineRepository.save(makeEvent(leadId, "bant_updated",
				"BANT section \"" + bantKey.toUpperCase() + "\" was updated.", null, null, null));
		return saved;
	}

	@GetMapping("/{leadId}/timeline")
	public List<LeadTimeline> getTimeline(@PathVariable Integer leadId) {
		return leadTimelineRepository.findByLeadIdOrderByIdDesc(leadId);
	}

	@PostMapping("/{leadId}/timeline-event")
	public LeadTimeline addTimelineEvent(@PathVariable Integer leadId, @RequestBody LeadTimeline event) {
		event.setLeadId(leadId);
		if (event.getCreated_at() == null || event.getCreated_at().isEmpty())
			event.setCreated_at(now());
		return leadTimelineRepository.save(event);
	}

	@PostMapping("/{id}/convert")
	public ResponseEntity<Map<String, Object>> convertLead(@PathVariable Integer id,
			@RequestBody Map<String, Object> body) {
		Leads lead = Service.getdetailsbyId(id);
		if (lead == null)
			return ResponseEntity.notFound().build();

		Map<String, Object> result = new HashMap<>();

		try {
			Contact contact = new Contact();
			contact.setFirst_name(lead.getFirst_name());
			contact.setLast_name(lead.getLast_name());
			contact.setEmail(lead.getEmail());
			contact.setPhone(lead.getPhone());
			contact.setMobile_(lead.getMobile());
			contact.setCompany_name(lead.getCompany());
			contact.setLead_source(lead.getLead_source());
			contact.setMailing_street(lead.getStreet());
			contact.setMailing_city(lead.getAddress());
			contact.setMailing_state(lead.getState());
			contact.setMailing_country(lead.getCountry());
			contact.setMailing_zip(lead.getZip_code());
			Contact savedContact = contactService.Savedata(contact);
			result.put("contact_id", savedContact.getId());
			result.put("contact_name", (lead.getFirst_name() != null ? lead.getFirst_name() : "") + " "
					+ (lead.getLast_name() != null ? lead.getLast_name() : ""));
		} catch (Exception e) {
			result.put("contact_error", e.getMessage());
		}

		try {
			Company company = new Company();
			company.setCompany_name(lead.getCompany());
			company.setPhone(lead.getPhone());
			company.setWebsite(lead.getWebsite());
			company.setBilling_city(lead.getAddress());
			company.setBilling_state(lead.getState());
			company.setBilling_country(lead.getCountry());
			company.setBilling_code(lead.getZip_code());
			try {
				Long userId = appUserService.getLoggedInUserId();
				company.setCreatedBy(userId);
				company.setUpdatedBy(userId);
			} catch (Exception ignored) {
			}
			Company savedCompany = companyRepository.save(company);
			result.put("company_id", savedCompany.getId());
			result.put("company_name", lead.getCompany());
		} catch (Exception e) {
			result.put("company_error", e.getMessage());
		}

		// Auto-create / link Customer record
		if (customerService != null) {
			try {
				com.codewithhimanshu.customer.entity.Customer savedCustomer = customerService.createCustomerFromLead(lead, body);
				if (savedCustomer != null) {
					result.put("customer_id", savedCustomer.getId());
					result.put("customer_code", savedCustomer.getCustomerId());
					result.put("customer_name", savedCustomer.getCustomerName());
				}
			} catch (Exception e) {
				result.put("customer_error", e.getMessage());
			}
		}

		boolean createDeal = Boolean.TRUE.equals(body.get("create_deal"))
				|| "true".equals(String.valueOf(body.get("create_deal")));
		if (createDeal) {
			try {
				Deals deal = new Deals();

				String autoName = ((lead.getLeadName() != null ? lead.getLeadName() : "")
						+ (lead.getCompany() != null && !lead.getCompany().trim().isEmpty() ? "_" + lead.getCompany() : ""))
						.trim();
				String dealName = body.containsKey("deal_name") && !body.get("deal_name").toString().trim().isEmpty()
						? body.get("deal_name").toString()
						: autoName;
				deal.setDeal_name(dealName);
				deal.setCompany_name(lead.getCompany());
				deal.setContact_name(lead.getLeadName());
				deal.setLead_source(lead.getLead_source());

				deal.setStage("Lead gen by Pre-Sales");
				deal.setPipline(body.getOrDefault("pipeline", "Key Account") + "");

				deal.setProduct(
						body.getOrDefault("product_line", lead.getProducts() != null ? lead.getProducts() : "") + "");

				String buVal = body.containsKey("business_unit") ? body.get("business_unit").toString()
						: (lead.getBusiness_unit() != null ? lead.getBusiness_unit() : "");
				deal.setBusiness_unit(buVal);
				deal.setClosing_date(body.getOrDefault("closing_date", "") + "");
				deal.setDeal_owner(lead.getLead_owner() != null ? lead.getLead_owner() : "Pre-Sales");

				String leadCurrency = lead.getCurrency();
				double leadExRate = lead.getExchange_rate();
				deal.setCurrency(leadCurrency != null && !leadCurrency.trim().isEmpty() ? leadCurrency : "INR");
				deal.setExchange_rate(
						leadExRate > 0 ? java.math.BigDecimal.valueOf(leadExRate) : java.math.BigDecimal.ONE);

				deal.setQuantity("1");
				deal.setPer_unit_cost("0");
				deal.setPriority("Medium");
				deal.setDescription("");
				deal.setCampaign_source("");
				deal.setLead_scale("");
				deal.setManager("");
				deal.setSap_customer_code("");
				deal.setReason_for_lost("");
				deal.setDealer_assigned("");
				deal.setSecondary_contacts("");

				try {
					deal.setAmount(Double.parseDouble(body.getOrDefault("amount", "0") + ""));
				} catch (Exception ignored) {
				}

				Deals savedDeal = dealsService.Savedata(deal);
				result.put("deal_id", savedDeal.getId());
				result.put("deal_name", savedDeal.getDeal_name());
				result.put("deal_currency", savedDeal.getCurrency());
			} catch (Exception e) {
				result.put("deal_error", e.getMessage());
			}
		}

		String oldStatus = lead.getStatus();
		lead.setStatus("Converted");
		Service.Savedata(lead);
		leadTimelineRepository.save(makeEvent(id, "lead_converted",
				"Lead was converted to Contact" + (createDeal ? ", Company and Deal." : " and Company."),
				lead.getLead_owner(), oldStatus, "Converted"));

		result.put("success", true);
		result.put("lead_id", id);
		return ResponseEntity.ok(result);
	}

	@PostMapping("/{id}/convert-to-contact")
	public ResponseEntity<Map<String, Object>> convertLeadToContact(@PathVariable Integer id,
			@RequestBody Map<String, Object> body) {
		Leads lead = Service.getdetailsbyId(id);
		if (lead == null)
			return ResponseEntity.notFound().build();

		Map<String, Object> result = new HashMap<>();

		try {
			Contact contact = new Contact();

			String firstName = body.containsKey("first_name") && body.get("first_name") != null
					? body.get("first_name").toString()
					: lead.getFirst_name();
			String lastName = body.containsKey("last_name") && body.get("last_name") != null
					? body.get("last_name").toString()
					: lead.getLast_name();
			String emailVal = body.containsKey("email") && body.get("email") != null ? body.get("email").toString()
					: lead.getEmail();
			String phoneVal = body.containsKey("phone") && body.get("phone") != null ? body.get("phone").toString()
					: lead.getPhone();
			String mobileVal = body.containsKey("mobile") && body.get("mobile") != null ? body.get("mobile").toString()
					: lead.getMobile();
			String companyVal = body.containsKey("company_name") && body.get("company_name") != null
					? body.get("company_name").toString()
					: lead.getCompany();
			String titleVal = body.containsKey("title") && body.get("title") != null ? body.get("title").toString()
					: lead.getJob_title();
			String ownerVal = body.containsKey("contact_owner") && body.get("contact_owner") != null
					? body.get("contact_owner").toString()
					: lead.getLead_owner();

			contact.setFirst_name(firstName);
			contact.setLast_name(lastName);
			contact.setEmail(emailVal);
			contact.setPhone(phoneVal);
			contact.setMobile_(mobileVal);
			contact.setCompany_name(companyVal);
			contact.setTitle(titleVal);
			contact.setContact_owner(ownerVal != null ? ownerVal : "Pre-Sales");
			contact.setLead_source(lead.getLead_source());
			contact.setProducts(lead.getProducts());
			contact.setGender(lead.getGender());

			contact.setMailing_street(lead.getStreet());
			contact.setMailing_city(lead.getAddress());
			contact.setMailing_state(lead.getState());
			contact.setMailing_country(lead.getCountry());
			contact.setMailing_zip(lead.getZip_code());

			Contact savedContact = contactService.Savedata(contact);
			result.put("contact_id", savedContact.getId());
			result.put("contact_name", (firstName != null ? firstName : "") + " " + (lastName != null ? lastName : ""));
			result.put("first_name", firstName);
			result.put("last_name", lastName);
			result.put("email", emailVal);
			result.put("company_name", companyVal);
		} catch (Exception e) {
			result.put("contact_error", e.getMessage());
			return ResponseEntity.status(500).body(result);
		}

		String oldStatus = lead.getStatus();
		lead.setStatus("Converted");
		Service.Savedata(lead);
		leadTimelineRepository.save(makeEvent(id, "lead_converted", "Lead was converted to Contact.",
				lead.getLead_owner(), oldStatus, "Converted"));

		result.put("success", true);
		result.put("lead_id", id);
		return ResponseEntity.ok(result);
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

			List<Map<String, String>> rows = new ArrayList<>();
			BufferedReader reader = new BufferedReader(
					new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8));

			String headerLine = reader.readLine();
			if (headerLine == null || headerLine.trim().isEmpty()) {
				result.put("error", "File has no header row.");
				return ResponseEntity.badRequest().body(result);
			}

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

			for (int i = 0; i < rows.size(); i++) {
				Map<String, String> row = rows.get(i);
				String leadName = row.getOrDefault("lead_name", "").trim();

				if (leadName.isEmpty()) {
					failedCount++;
					errors.add("Row " + (i + 2) + ": lead_name is required");
					continue;
				}

				try {
					Leads lead = new Leads();
					lead.setLeadName(leadName);
					lead.setFirst_name(row.getOrDefault("first_name", ""));
					lead.setMiddle_name(row.getOrDefault("middle_name", ""));
					lead.setLast_name(row.getOrDefault("last_name", ""));
					lead.setSalutation(notBlankOr(row.get("salutation"), "-None-"));
					lead.setEmail(row.getOrDefault("email", ""));
					lead.setSecondary_email(row.getOrDefault("secondary_email", ""));
					lead.setPhone(row.getOrDefault("phone", ""));
					lead.setMobile(row.getOrDefault("mobile", ""));
					lead.setPhone1(row.getOrDefault("phone1", ""));
					lead.setCompany(row.getOrDefault("company", ""));
					lead.setJob_title(row.getOrDefault("job_title", ""));
					lead.setWebsite(row.getOrDefault("website", ""));
					lead.setLead_owner(notBlankOr(row.get("lead_owner"), "Pre-Sales"));
					String rawStatus = notBlankOr(row.get("lead_status"), row.get("status"));
					lead.setStatus(notBlankOr(rawStatus, "Not Contacted"));
					lead.setLead_source(notBlankOr(row.get("lead_source"), "-None-"));
					lead.setSource_name(row.getOrDefault("source_name", ""));
					lead.setLead_scale(notBlankOr(row.get("lead_scale"), "Not Entered"));
					lead.setProducts(notBlankOr(row.get("products"), "-None-"));
					lead.setSub_products(notBlankOr(row.get("sub_products"), "-None-"));
					lead.setCountry(row.getOrDefault("country", ""));
					lead.setState(row.getOrDefault("state", ""));
					lead.setZip_code(row.getOrDefault("zip_code", ""));
					lead.setStreet(row.getOrDefault("street", ""));
					lead.setAddress(row.getOrDefault("address", ""));
					lead.setCurrency(notBlankOr(row.get("currency"), "INR"));
					lead.setExchange_rate(1.0);
					lead.setCurrency_source("DEFAULT");
					lead.setB2c_lead_source(row.getOrDefault("b2c_lead_source", ""));
					lead.setIntent_type(row.getOrDefault("intent_type", ""));
					lead.setWalk_in_flag(row.getOrDefault("walk_in_flag", ""));
					lead.setIdentified_at_pos(row.getOrDefault("identified_at_pos", ""));
					lead.setConversion_target(row.getOrDefault("conversion_target", ""));
					lead.setBant(row.getOrDefault("bant", ""));
					lead.setStatus_mod_date(row.getOrDefault("status_mod_date", ""));

					lead.setIndustry(row.getOrDefault("industry", ""));
					lead.setDealer_assigned(row.getOrDefault("dealer_assigned", ""));
					String eoRaw = row.getOrDefault("email_opt_out", "").toLowerCase();
					lead.setEmail_opt_out("true".equals(eoRaw) || "1".equals(eoRaw) || "yes".equals(eoRaw));
					lead.setTitle(row.getOrDefault("title", ""));
					String desc = row.getOrDefault("description_", row.getOrDefault("description", ""));
					lead.setDescription_(desc);

					Leads saved = Service.Savedata(lead);
					leadTimelineRepository.save(makeEvent(saved.getId(), "lead_created",
							"Lead \"" + saved.getLeadName() + "\" created via bulk upload.", saved.getLead_owner(),
							null, null));
					successCount++;

				} catch (Exception e) {
					failedCount++;
					errors.add("Row " + (i + 2) + " (" + leadName + "): " + e.getMessage());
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
	public ResponseEntity<List<com.codewithhimanshu.demo.Entity.Leads>> advancedFilter(
			@RequestBody com.codewithhimanshu.demo.Entity.FilterRequest filterRequest) {

		Long accountId = null;
		try {
			accountId = com.codewithhimanshu.users.service1.AppUserServiceImpl.class.cast(advancedFilterService)
					.getLoggedInUserAccountId();
		} catch (Exception ignored) {
		}

		List<com.codewithhimanshu.demo.Entity.Leads> result = advancedFilterService.filter(filterRequest,
				com.codewithhimanshu.demo.Entity.Leads.class, accountId);
		return ResponseEntity.ok(result);
	}

	@GetMapping("/saved-filters")
	public ResponseEntity<List<com.codewithhimanshu.demo.Entity.SavedFilter>> getLeadSavedFilters() {
		return ResponseEntity.ok(savedFilterService.getAll("LEAD"));
	}

	@PostMapping("/saved-filters")
	public ResponseEntity<com.codewithhimanshu.demo.Entity.SavedFilter> createLeadSavedFilter(
			@RequestBody com.codewithhimanshu.demo.Entity.SavedFilter filter) {
		filter.setModule("LEAD");
		return ResponseEntity.ok(savedFilterService.create(filter));
	}

	@PutMapping("/saved-filters/{id}")
	public ResponseEntity<com.codewithhimanshu.demo.Entity.SavedFilter> updateLeadSavedFilter(@PathVariable Integer id,
			@RequestBody com.codewithhimanshu.demo.Entity.SavedFilter filter) {
		return ResponseEntity.ok(savedFilterService.update(id, filter));
	}

	@DeleteMapping("/saved-filters/{id}")
	public ResponseEntity<Map<String, Object>> deleteLeadSavedFilter(@PathVariable Integer id) {
		savedFilterService.delete(id);
		return ResponseEntity.ok(Collections.singletonMap("deleted", (Object) id));
	}

	@Autowired
	private LeadAttachmentService leadAttachmentService;

	@Autowired
	private JavaMailSender javaMailSender;

	@PostMapping("/send-email")
	public ResponseEntity<Map<String, Object>> sendLeadEmail(@RequestParam("to") String to,
			@RequestParam(value = "cc", required = false, defaultValue = "") String cc,
			@RequestParam(value = "bcc", required = false, defaultValue = "") String bcc,
			@RequestParam(value = "subject", required = false, defaultValue = "") String subject,
			@RequestParam(value = "body", required = false, defaultValue = "") String body,
			@RequestParam(value = "leadId", required = false) Integer leadId,
			@RequestParam(value = "performedBy", required = false, defaultValue = "System") String performedBy,
			@RequestParam(value = "scheduledAt", required = false) String scheduledAt,
			@RequestParam(value = "attachments", required = false) List<MultipartFile> attachments) {

		Map<String, Object> result = new HashMap<>();
		try {
			MimeMessage msg = javaMailSender.createMimeMessage();

			MimeMessageHelper helper = new MimeMessageHelper(msg, true, "UTF-8");

			// Recipients
			String[] toArr = to.split("[,;]+");
			helper.setTo(toArr);
			if (cc != null && !cc.trim().isEmpty()) {
				helper.setCc(cc.split("[,;]+"));
			}
			if (bcc != null && !bcc.trim().isEmpty()) {
				helper.setBcc(bcc.split("[,;]+"));
			}
			helper.setSubject(subject != null ? subject : "(No Subject)");
			// HTML body
			helper.setText(body != null ? body : "", true);

			// File attachments
			if (attachments != null) {
				for (MultipartFile file : attachments) {
					if (file != null && !file.isEmpty()) {
						helper.addAttachment(
								file.getOriginalFilename() != null ? file.getOriginalFilename() : "attachment",
								new ByteArrayResource(file.getBytes()));
					}
				}
			}

			javaMailSender.send(msg);

			// Timeline event
			if (leadId != null) {
				String desc = "Email sent to " + to
						+ (subject != null && !subject.trim().isEmpty() ? " — Subject: \"" + subject + "\"" : "")
						+ (attachments != null && !attachments.isEmpty()
								? " with " + attachments.size() + " attachment(s)"
								: "");
				LeadTimeline event = makeEvent(leadId, "email_sent", desc, performedBy, null, null);
				leadTimelineRepository.save(event);
			}

			result.put("success", true);
			result.put("message", "Email sent successfully");
			return ResponseEntity.ok(result);

		} catch (Exception e) {
			result.put("success", false);
			result.put("error", e.getMessage());
			return ResponseEntity.status(500).body(result);
		}
	}

	@GetMapping("/{leadId}/attachments")
	public ResponseEntity<List<LeadAttachment>> getLeadAttachments(@PathVariable Integer leadId) {
		return ResponseEntity.ok(leadAttachmentService.getAttachments(leadId));
	}

	@PostMapping("/{leadId}/attachments")
	public ResponseEntity<LeadAttachment> uploadLeadAttachment(@PathVariable Integer leadId,
			@RequestParam("file") MultipartFile file,
			@RequestParam(value = "uploadedBy", required = false, defaultValue = "System") String uploadedBy)
			throws Exception {
		return ResponseEntity.ok(leadAttachmentService.uploadAttachment(leadId, file, uploadedBy));
	}

	@DeleteMapping("/{leadId}/attachments/{attachId}")
	public ResponseEntity<Void> deleteLeadAttachment(@PathVariable Integer leadId, @PathVariable Long attachId) {
		leadAttachmentService.deleteAttachment(leadId, attachId);
		return ResponseEntity.noContent().build();
	}

	@GetMapping("/attachments/download/{fileName}")
	public ResponseEntity<Resource> downloadLeadAttachment(@PathVariable String fileName) {
		LeadAttachment att = leadAttachmentService.getAttachmentByFileName(fileName);
		File file = new File(att.getFilePath());
		Resource resource = new FileSystemResource(file);
		String mimeType = att.getFileType() != null ? att.getFileType() : "application/octet-stream";
		return ResponseEntity.ok().contentType(MediaType.parseMediaType(mimeType))
				.header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + att.getFileOriginalName() + "\"")
				.body(resource);
	}

	@PatchMapping("/{id}/ai-summary")
	public ResponseEntity<?> saveAiSummary(@PathVariable Integer id, @RequestBody Map<String, String> body) {
		try {
			Leads lead = Service.getdetailsbyId(id);
			if (lead == null) {
				return ResponseEntity.notFound().build();
			}

			if (body.containsKey("ai_summary")) {
				lead.setAi_summary(body.get("ai_summary"));
			}

			if (body.containsKey("ai_summarized_at")) {
				try {
					lead.setAi_summarized_at(
							LocalDateTime.parse(body.get("ai_summarized_at"), DateTimeFormatter.ISO_DATE_TIME));
				} catch (Exception ignored) {
					lead.setAi_summarized_at(LocalDateTime.now());
				}
			}

			Leads saved = Service.Savedata(lead);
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

	@PatchMapping("/{id}/approve")
	public ResponseEntity<Map<String, Object>> approveLead(@PathVariable Integer id,
			@RequestBody(required = false) Map<String, Object> body) {

		Map<String, Object> result = new HashMap<>();
		try {
			Leads lead = Service.getdetailsbyId(id);
			if (lead == null) {
				result.put("success", false);
				result.put("error", "Lead not found");
				return ResponseEntity.status(404).body(result);
			}

			String approvedBy = (body != null && body.containsKey("approvedBy") && body.get("approvedBy") != null)
					? body.get("approvedBy").toString()
					: "System";

			String previousQualStatus = lead.getQualification_status();

			lead.setQualification_status("Approved");
			lead.setQualified_by(approvedBy);
			lead.setQualified_on(now());

			Leads saved = Service.Savedata(lead);

			leadTimelineRepository.save(makeEvent(id, "lead_approved",
					"Lead was approved by \"" + approvedBy + "\". Qualification status changed from \""
							+ (previousQualStatus != null ? previousQualStatus : "—") + "\" to \"Approved\".",
					approvedBy, previousQualStatus, "Approved"));

			result.put("success", true);
			result.put("message", "Lead approved successfully");
			result.put("qualification_status", saved.getQualification_status());
			result.put("qualified_by", saved.getQualified_by());
			result.put("qualified_on", saved.getQualified_on());
			return ResponseEntity.ok(result);

		} catch (Exception e) {
			result.put("success", false);
			result.put("error", e.getMessage());
			return ResponseEntity.status(500).body(result);
		}
	}

	@PostMapping(value = "/bulk-upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public ResponseEntity<Map<String, Object>> bulkUploadLeads(@RequestParam("file") MultipartFile file) {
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
				String leadName = getVal(row, "lead_name", "leadname", "name", "full_name", "fullname");
				if (leadName == null || leadName.trim().isEmpty()) {
					failedCount++;
					errors.add("Row " + (i + 1) + ": Missing lead_name");
					continue;
				}

				try {
					Leads lead = new Leads();
					lead.setLeadName(leadName.trim());
					lead.setCompany(getVal(row, "company_name", "companyname", "company", "account_name"));
					lead.setPrimary_contact_name(getVal(row, "contact_name", "contactname", "contact"));
					lead.setEmail(getVal(row, "email", "email_address", "contact_email"));
					lead.setPhone(getVal(row, "phone_number", "phone", "phonenumber", "contact_phone", "mobile"));
					lead.setStatus(getValDef(row, "New", "lead_status", "status", "leadstatus"));
					lead.setLead_scale(getVal(row, "priority", "lead_priority", "lead_scale"));
					lead.setLead_source(getVal(row, "lead_source", "source", "leadsource"));
					lead.setJob_title(getVal(row, "job_title", "designation", "title"));
					lead.setState(getVal(row, "state", "address_state"));
					lead.setCountry(getVal(row, "country", "address_country"));
					lead.setZip_code(getVal(row, "pincode", "zip", "postal_code", "zip_code"));
					lead.setDescription_(getVal(row, "description", "notes", "remark", "description_"));
					lead.setLead_owner(getValDef(row, "Admin", "lead_owner", "owner"));

					Leads saved = Service.Savedata(lead);
					leadTimelineRepository.save(makeEvent(saved.getId(), "lead_created",
							"Lead \"" + saved.getLeadName() + "\" was created via bulk import.",
							saved.getLead_owner(), null, null));
					successCount++;
				} catch (Exception ex) {
					failedCount++;
					errors.add("Row " + (i + 1) + " (" + leadName + "): " + ex.getMessage());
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
	public ResponseEntity<Map<String, Object>> bulkCreateLeads(@RequestBody List<Leads> leads) {
		Map<String, Object> result = new HashMap<>();
		int successCount = 0;
		int failedCount = 0;
		for (Leads lead : leads) {
			try {
				Leads saved = Service.Savedata(lead);
				leadTimelineRepository.save(makeEvent(saved.getId(), "lead_created",
						"Lead \"" + saved.getLeadName() + "\" was created via bulk intake.",
						saved.getLead_owner(), null, null));
				successCount++;
			} catch (Exception e) {
				failedCount++;
			}
		}
		result.put("success", true);
		result.put("totalRecords", leads.size());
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