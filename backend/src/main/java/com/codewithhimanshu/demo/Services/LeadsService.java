package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.DocumentSequence.service.DocumentSequence_Service;
import com.codewithhimanshu.currency.service.CurrencyService;
import com.codewithhimanshu.demo.Repository.LeadsRepository;
import com.codewithhimanshu.demo.Entity.Leads;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class LeadsService {

	@Autowired
	private LeadsRepository Repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	@Autowired
	private DocumentSequence_Service documentSequenceService;

	@Autowired
	private CurrencyService currencyService;

	@Autowired(required = false)
	private com.codewithhimanshu.Webhook.service.Webhook_Service webhookService;

	public Leads Savedata(Leads data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null) {
			data.setAccountId(accountId);
		}

		Long userId = currentUserId();
		if (data.getId() == null) {
			data.setCreatedBy(userId);
		}
		data.setUpdatedBy(userId);

		if (data.getId() == null && accountId != null) {
			if (data.getEmail() != null && !data.getEmail().isBlank()) {
				boolean emailExists = Repository.findByEmailIgnoreCaseAndAccountId(data.getEmail().trim(), accountId)
						.isPresent();
				if (emailExists) {
					throw new ResponseStatusException(HttpStatus.CONFLICT, "A lead with this email already exists.");
				}
			}
			if (data.getLeadName() != null && !data.getLeadName().isBlank() && data.getCompany() != null
					&& !data.getCompany().isBlank()) {
				boolean nameExists = Repository.existsByLeadNameIgnoreCaseAndCompanyIgnoreCaseAndAccountId(
						data.getLeadName().trim(), data.getCompany().trim(), accountId);
				if (nameExists) {
					throw new ResponseStatusException(HttpStatus.CONFLICT,
							"A lead with this name and company already exists.");
				}
			}
		}

		if (data.getId() == null && (data.getSequenceNo() == null || data.getSequenceNo().isBlank())) {
			try {
				String seqNo = documentSequenceService.generateNext("LEAD");
				data.setSequenceNo(seqNo);
			} catch (Exception e) {

			}
		}

		boolean isNewLead = (data.getId() == null);
		data.setLead_score(calculateLeadScore(data));
		data.setLead_score_label(resolveScoreLabel(data.getLead_score()));

		Leads saved = Repository.save(data);
		if (webhookService != null) {
			try {
				webhookService.publishEvent(isNewLead ? "lead.created" : "lead.updated", "CRM", saved);
			} catch (Exception ignored) {}
		}

		return saved;
	}

	public List<Leads> getdetails() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null) {
			return Repository.findAll();
		}
		return Repository.findByAccountId(accountId);
	}

	public Leads getdetailsbyId(Integer id) {
		return Repository.findById(id).orElse(null);
	}

	public void delete_by_id(Integer id) {
		Repository.deleteById(id);
		if (webhookService != null) {
			try {
				webhookService.publishEvent("lead.deleted", "CRM", java.util.Map.of("id", id, "event", "lead.deleted"));
			} catch (Exception ignored) {}
		}
	}

	public Leads update(Leads data, Integer id) {
		Leads old = Repository.findById(id).orElse(null);
		if (old == null)
			return data;

		String oldCurrency = old.getCurrency();
		double oldRate = old.getExchange_rate();

		if (data.getLeadName() != null)
			old.setLeadName(data.getLeadName());
		if (data.getFirst_name() != null)
			old.setFirst_name(data.getFirst_name());
		if (data.getMiddle_name() != null)
			old.setMiddle_name(data.getMiddle_name());
		if (data.getLast_name() != null)
			old.setLast_name(data.getLast_name());
		if (data.getSalutation() != null)
			old.setSalutation(data.getSalutation());
		if (data.getCompany() != null)
			old.setCompany(data.getCompany());
		if (data.getEmail() != null)
			old.setEmail(data.getEmail());
		if (data.getPhone() != null)
			old.setPhone(data.getPhone());
		if (data.getMobile() != null)
			old.setMobile(data.getMobile());
		if (data.getPhone1() != null)
			old.setPhone1(data.getPhone1());
		if (data.getWebsite() != null)
			old.setWebsite(data.getWebsite());
		if (data.getSecondary_email() != null)
			old.setSecondary_email(data.getSecondary_email());
		if (data.getJob_title() != null)
			old.setJob_title(data.getJob_title());
		if (data.getLead_owner() != null)
			old.setLead_owner(data.getLead_owner());
		if (data.getLead_source() != null)
			old.setLead_source(data.getLead_source());
		if (data.getStatus() != null)
			old.setStatus(data.getStatus());
		if (data.getLead_scale() != null)
			old.setLead_scale(data.getLead_scale());
		if (data.getProducts() != null)
			old.setProducts(data.getProducts());
		if (data.getSub_products() != null)
			old.setSub_products(data.getSub_products());
		if (data.getCurrency() != null)
			old.setCurrency(data.getCurrency());
		if (data.getSource_name() != null)
			old.setSource_name(data.getSource_name());
		if (data.getStatus_mod_date() != null)
			old.setStatus_mod_date(data.getStatus_mod_date());
		if (data.getBant() != null)
			old.setBant(data.getBant());
		if (data.getIndustry() != null)
			old.setIndustry(data.getIndustry());
		if (data.getDescription_() != null)
			old.setDescription_(data.getDescription_());
		if (data.getCountry() != null)
			old.setCountry(data.getCountry());
		if (data.getState() != null)
			old.setState(data.getState());
		if (data.getZip_code() != null)
			old.setZip_code(data.getZip_code());
		if (data.getStreet() != null)
			old.setStreet(data.getStreet());
		if (data.getAddress() != null)
			old.setAddress(data.getAddress());
		if (data.getB2c_lead_source() != null)
			old.setB2c_lead_source(data.getB2c_lead_source());
		if (data.getIntent_type() != null)
			old.setIntent_type(data.getIntent_type());
		if (data.getWalk_in_flag() != null)
			old.setWalk_in_flag(data.getWalk_in_flag());
		if (data.getIdentified_at_pos() != null)
			old.setIdentified_at_pos(data.getIdentified_at_pos());
		if (data.getConversion_target() != null)
			old.setConversion_target(data.getConversion_target());
		if (data.getGender() != null)
			old.setGender(data.getGender());
		if (data.getLead_type() != null)
			old.setLead_type(data.getLead_type());
		if (data.getRequest_type() != null)
			old.setRequest_type(data.getRequest_type());
		if (data.getWhatsapp() != null)
			old.setWhatsapp(data.getWhatsapp());
		if (data.getPhone_ext() != null)
			old.setPhone_ext(data.getPhone_ext());
		if (data.getAnnual_revenue() != null)
			old.setAnnual_revenue(data.getAnnual_revenue());
		if (data.getNo_of_employees() != null)
			old.setNo_of_employees(data.getNo_of_employees());
		if (data.getMarket_segment() != null)
			old.setMarket_segment(data.getMarket_segment());
		if (data.getTerritory() != null)
			old.setTerritory(data.getTerritory());
		if (data.getFax() != null)
			old.setFax(data.getFax());
		if (data.getQualification_status() != null)
			old.setQualification_status(data.getQualification_status());
		if (data.getQualified_by() != null)
			old.setQualified_by(data.getQualified_by());
		if (data.getQualified_on() != null)
			old.setQualified_on(data.getQualified_on());
		if (data.getGeoCountryId() != null)
			old.setGeoCountryId(data.getGeoCountryId());
		if (data.getGeoCountryName() != null)
			old.setGeoCountryName(data.getGeoCountryName());
		if (data.getGeoStateId() != null)
			old.setGeoStateId(data.getGeoStateId());
		if (data.getGeoStateName() != null)
			old.setGeoStateName(data.getGeoStateName());
		if (data.getGeoRegionId() != null)
			old.setGeoRegionId(data.getGeoRegionId());
		if (data.getGeoRegionName() != null)
			old.setGeoRegionName(data.getGeoRegionName());
		if (data.getGeoDistrictId() != null)
			old.setGeoDistrictId(data.getGeoDistrictId());
		if (data.getGeoDistrictName() != null)
			old.setGeoDistrictName(data.getGeoDistrictName());
		if (data.getGeoCityId() != null)
			old.setGeoCityId(data.getGeoCityId());
		if (data.getGeoCityName() != null)
			old.setGeoCityName(data.getGeoCityName());
		if (data.getGeoAreaId() != null)
			old.setGeoAreaId(data.getGeoAreaId());
		if (data.getGeoAreaName() != null)
			old.setGeoAreaName(data.getGeoAreaName());
		if (data.getGeoTerritoryId() != null)
			old.setGeoTerritoryId(data.getGeoTerritoryId());
		if (data.getGeoTerritoryName() != null)
			old.setGeoTerritoryName(data.getGeoTerritoryName());
		if (data.getGeoRouteId() != null)
			old.setGeoRouteId(data.getGeoRouteId());
		if (data.getGeoRouteName() != null)
			old.setGeoRouteName(data.getGeoRouteName());
		if (data.getParent_company() != null)
			old.setParent_company(data.getParent_company());
		if (data.getCompany_size() != null)
			old.setCompany_size(data.getCompany_size());
		if (data.getNumber_of_locations() != null)
			old.setNumber_of_locations(data.getNumber_of_locations());
		if (data.getCompany_website() != null)
			old.setCompany_website(data.getCompany_website());
		if (data.getGst_tax_id() != null)
			old.setGst_tax_id(data.getGst_tax_id());
		if (data.getLinkedin_company_page() != null)
			old.setLinkedin_company_page(data.getLinkedin_company_page());
		if (data.getHeadquarters_location() != null)
			old.setHeadquarters_location(data.getHeadquarters_location());
		if (data.getBusiness_type() != null)
			old.setBusiness_type(data.getBusiness_type());
		if (data.getBusiness_unit() != null)
			old.setBusiness_unit(data.getBusiness_unit());
		if (data.getLead_category() != null)
			old.setLead_category(data.getLead_category());
		if (data.getPrimary_contact_name() != null)
			old.setPrimary_contact_name(data.getPrimary_contact_name());
		if (data.getPrimary_contact_designation() != null)
			old.setPrimary_contact_designation(data.getPrimary_contact_designation());
		if (data.getPrimary_contact_mobile() != null)
			old.setPrimary_contact_mobile(data.getPrimary_contact_mobile());
		if (data.getPrimary_contact_email() != null)
			old.setPrimary_contact_email(data.getPrimary_contact_email());
		if (data.getDecision_maker_name() != null)
			old.setDecision_maker_name(data.getDecision_maker_name());
		if (data.getDecision_maker_role() != null)
			old.setDecision_maker_role(data.getDecision_maker_role());
		if (data.getDecision_maker_influence() != null)
			old.setDecision_maker_influence(data.getDecision_maker_influence());
		if (data.getBuying_committee() != null)
			old.setBuying_committee(data.getBuying_committee());
		if (data.getExisting_customer() != null)
			old.setExisting_customer(data.getExisting_customer());
		if (data.getExisting_vendor() != null)
			old.setExisting_vendor(data.getExisting_vendor());
		if (data.getCompetitor_in_use() != null)
			old.setCompetitor_in_use(data.getCompetitor_in_use());
		if (data.getCurrent_solution() != null)
			old.setCurrent_solution(data.getCurrent_solution());
		if (data.getContract_renewal_date() != null)
			old.setContract_renewal_date(data.getContract_renewal_date());
		if (data.getAccount_owner() != null)
			old.setAccount_owner(data.getAccount_owner());
		if (data.getStrategic_account() != null)
			old.setStrategic_account(data.getStrategic_account());
		if (data.getMarketing_source() != null)
			old.setMarketing_source(data.getMarketing_source());
		if (data.getMarketing_campaign() != null)
			old.setMarketing_campaign(data.getMarketing_campaign());
		if (data.getMarketing_medium() != null)
			old.setMarketing_medium(data.getMarketing_medium());
		if (data.getUtm_source() != null)
			old.setUtm_source(data.getUtm_source());
		if (data.getUtm_campaign() != null)
			old.setUtm_campaign(data.getUtm_campaign());
		if (data.getReferral_partner() != null)
			old.setReferral_partner(data.getReferral_partner());
		if (data.getEvent_name() != null)
			old.setEvent_name(data.getEvent_name());
		if (data.getInterested_product() != null)
			old.setInterested_product(data.getInterested_product());
		if (data.getProduct_quantity() != null)
			old.setProduct_quantity(data.getProduct_quantity());
		if (data.getEstimated_deal_value() != null)
			old.setEstimated_deal_value(data.getEstimated_deal_value());
		if (data.getExpected_users() != null)
			old.setExpected_users(data.getExpected_users());
		if (data.getUse_case() != null)
			old.setUse_case(data.getUse_case());
		if (data.getProduct_priority() != null)
			old.setProduct_priority(data.getProduct_priority());
		if (data.getTender_number() != null)
			old.setTender_number(data.getTender_number());
		if (data.getRfp_rfq_number() != null)
			old.setRfp_rfq_number(data.getRfp_rfq_number());
		if (data.getProcurement_stage() != null)
			old.setProcurement_stage(data.getProcurement_stage());
		if (data.getCompliance_requirement() != null)
			old.setCompliance_requirement(data.getCompliance_requirement());
		if (data.getSla_requirement() != null)
			old.setSla_requirement(data.getSla_requirement());
		if (data.getImplementation_timeline() != null)
			old.setImplementation_timeline(data.getImplementation_timeline());
		if (data.getCompetitor() != null)
			old.setCompetitor(data.getCompetitor());
		if (data.getPain_points() != null)
			old.setPain_points(data.getPain_points());
		if (data.getBusiness_challenges() != null)
			old.setBusiness_challenges(data.getBusiness_challenges());
		if (data.getProposed_solution() != null)
			old.setProposed_solution(data.getProposed_solution());
		if (data.getIntel_notes() != null)
			old.setIntel_notes(data.getIntel_notes());

		if (data.getLead_priority() != null)
			old.setLead_priority(data.getLead_priority());
		if (data.getLead_rating() != null)
			old.setLead_rating(data.getLead_rating());
		if (data.getFollow_up_date() != null)
			old.setFollow_up_date(data.getFollow_up_date());
		if (data.getNext_action() != null)
			old.setNext_action(data.getNext_action());
		if (data.getLast_contact_date() != null)
			old.setLast_contact_date(data.getLast_contact_date());
		if (data.getExpected_close_date() != null)
			old.setExpected_close_date(data.getExpected_close_date());
		if (data.getSales_region() != null)
			old.setSales_region(data.getSales_region());

		old.setLead_score(calculateLeadScore(old));
		old.setLead_score_label(resolveScoreLabel(old.getLead_score()));
		old.setUpdatedBy(currentUserId());

		Leads saved = Repository.save(old);

		String newCurrency = saved.getCurrency();
		if (newCurrency != null && !newCurrency.equals(oldCurrency)) {
			try {
				java.math.BigDecimal oldRateBD = oldCurrency != null ? java.math.BigDecimal.valueOf(oldRate) : null;
				java.math.BigDecimal newRateBD = java.math.BigDecimal.valueOf(saved.getExchange_rate());
				String changedBy = saved.getLead_owner() != null ? saved.getLead_owner() : "System";
				currencyService.logCurrencyChange("LEAD", Long.valueOf(saved.getId()), oldCurrency, newCurrency,
						oldRateBD, newRateBD, "OVERRIDE", changedBy);
			} catch (Exception ignored) {
			}
		}

		if (webhookService != null) {
			try {
				webhookService.publishEvent("lead.updated", "CRM", saved);
			} catch (Exception ignored) {}
		}

		return saved;
	}

	private int calculateLeadScore(Leads lead) {
		int score = 0;

		if ("Decision Maker".equalsIgnoreCase(lead.getDecision_maker_influence())
				|| "Decision Maker".equalsIgnoreCase(lead.getDecision_maker_role())) {
			score += 25;
		}

		if (lead.getAnnual_revenue() != null && !lead.getAnnual_revenue().isBlank()) {
			try {
				double rev = Double.parseDouble(lead.getAnnual_revenue().replaceAll("[^\\d.]", ""));
				if (rev >= 10000000)
					score += 20;
			} catch (NumberFormatException ignored) {
			}
		}

		if (lead.getBant() != null && lead.getBant().toLowerCase().contains("approved")) {
			score += 20;
		}

		if (lead.getBant() != null) {
			String bantLower = lead.getBant().toLowerCase();
			if (bantLower.contains("urgent") || bantLower.contains("high")) {
				score += 15;
			}
		}

		if (lead.getBant() != null) {
			String bantLower = lead.getBant().toLowerCase();
			if (bantLower.contains("immediate") || bantLower.contains("1 month") || bantLower.contains("1month")) {
				score += 10;
			}
		}

		if (lead.getFollow_up_date() != null && !lead.getFollow_up_date().isBlank()) {
			score += 5;
		}

		if ("High".equalsIgnoreCase(lead.getLead_priority())) {
			score += 5;
		}

		return Math.min(score, 100);
	}

	private String resolveScoreLabel(int score) {
		if (score >= 75)
			return "Hot Lead";
		if (score >= 40)
			return "Warm Lead";
		return "Cold Lead";
	}

	private Long currentUserId() {
		try {
			return appUserService.getLoggedInUserId();
		} catch (Exception e) {
			return null;
		}
	}
}