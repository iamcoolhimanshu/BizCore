package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.calendar.entity.CompanyCalendarMapping;
import com.codewithhimanshu.calendar.repository.CompanyCalendarMappingRepository;
import com.codewithhimanshu.demo.Repository.CompanyRepository;
import com.codewithhimanshu.demo.Entity.Company;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class CompanyService {

	@Autowired
	private CompanyRepository Repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	@Autowired
	private CompanyCalendarMappingRepository companyCalendarMappingRepository;

	public Company Savedata(Company data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null) {
			data.setAccountId(accountId);
		}
		Long userId = currentUserId();
		if (data.getId() == null) {
			data.setCreatedBy(userId);
		}
		data.setUpdatedBy(userId);
		Company saved = Repository.save(data);
		syncCalendarMapping(saved, data, accountId, userId);
		return hydrateCalendarConfig(saved);
	}

	public List<Company> getdetails() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		List<Company> list = (accountId == null)
				? Repository.findAll()
				: Repository.findByAccountId(accountId);
		list.forEach(this::hydrateCalendarConfig);
		return list;
	}

	public Company getdetailsbyId(Integer id) {
		return hydrateCalendarConfig(Repository.findById(id).get());
	}

	public void delete_by_id(Integer id) {
		Repository.deleteById(id);
	}

	public Company update(Company data, Integer id) {
		Company old = Repository.findById(id).get();

		// ── BASIC INFO ──────────────────────────────────────────
		old.setCompany_name(data.getCompany_name());
		old.setCompany_code(data.getCompany_code());
		old.setCompany_type(data.getCompany_type());
		old.setRegistration_number(data.getRegistration_number());
		old.setGst_number(data.getGst_number());
		old.setPan_number(data.getPan_number());
		old.setCompany_email(data.getCompany_email());
		old.setPhone(data.getPhone());
		old.setAlternate_phone(data.getAlternate_phone());
		old.setWebsite(data.getWebsite());
		old.setIndustry_type(data.getIndustry_type());
		old.setStatus(data.getStatus());

		// ── ADDRESS ─────────────────────────────────────────────
		old.setAddress_line1(data.getAddress_line1());
		old.setAddress_line2(data.getAddress_line2());
		old.setLandmark(data.getLandmark());
		old.setBilling_city(data.getBilling_city());
		old.setBilling_state(data.getBilling_state());
		old.setBilling_country(data.getBilling_country());
		old.setPincode(data.getPincode());
		old.setBilling_street(data.getBilling_street());
		old.setBilling_code(data.getBilling_code());

		// ── CONTACT PERSON ──────────────────────────────────────
		old.setContact_person_name(data.getContact_person_name());
		old.setContact_person_role(data.getContact_person_role());
		old.setContact_person_email(data.getContact_person_email());
		old.setContact_person_phone(data.getContact_person_phone());

		// ── TAX CONFIG ──────────────────────────────────────────
		old.setTax_configuration(data.getTax_configuration());
		old.setTds_applicable(data.getTds_applicable());
		old.setTds_percentage(data.getTds_percentage());

		// ── PAYMENT CONFIG ──────────────────────────────────────
		old.setCredit_limit(data.getCredit_limit());
		old.setCurrency_type(data.getCurrency_type());
		old.setPayment_terms(data.getPayment_terms());
		old.setPreferred_payment_mode(data.getPreferred_payment_mode());
		old.setPayment_collection_type(data.getPayment_collection_type());
		old.setBilling_cycle(data.getBilling_cycle());
		old.setPayment_due_days(data.getPayment_due_days());
		old.setLate_fee_applicable(data.getLate_fee_applicable());
		old.setLate_fee_percentage(data.getLate_fee_percentage());
		old.setDiscount_eligibility(data.getDiscount_eligibility());
		old.setDiscount_scheme(data.getDiscount_scheme());

		// ── BANK DETAILS ─────────────────────────────────────────
		old.setBank_account_name(data.getBank_account_name());
		old.setBank_name(data.getBank_name());
		old.setAccount_number(data.getAccount_number());
		old.setIfsc_code(data.getIfsc_code());
		old.setBranch_name(data.getBranch_name());
		old.setUpi_id(data.getUpi_id());
		old.setQr_code(data.getQr_code());
		old.setCheque_holder_name(data.getCheque_holder_name());
		old.setCheque_clearance_days(data.getCheque_clearance_days());

		// ── BILLING / SHIPPING ───────────────────────────────────
		old.setBilling_same_as_company(data.getBilling_same_as_company());
		old.setShipping_address(data.getShipping_address());
		old.setInvoice_prefix(data.getInvoice_prefix());

		// ── UPLOAD / MISC ────────────────────────────────────────
		old.setCompany_logo(data.getCompany_logo());
		old.setAgreement_document(data.getAgreement_document());
		old.setNotes(data.getNotes());

		// ── LEGACY ───────────────────────────────────────────────
		old.setCompany_owner(data.getCompany_owner());
		old.setSap_customer_name(data.getSap_customer_name());
		old.setSap_customer_code(data.getSap_customer_code());
		old.setProducts_(data.getProducts_());
		old.setDescription(data.getDescription());

		Long userId = currentUserId();
		old.setUpdatedBy(userId);

		Company saved = Repository.save(old);
		syncCalendarMapping(saved, data, saved.getAccountId(), userId);
		return hydrateCalendarConfig(saved);
	}

	private void syncCalendarMapping(Company saved, Company input, Long accountId, Long userId) {
		if (saved == null || saved.getId() == null || input == null) return;
		boolean hasAny = input.getDefault_holiday_calendar_id() != null
				|| (input.getDefault_holiday_calendar_name() != null && !input.getDefault_holiday_calendar_name().isEmpty())
				|| input.getDefault_location_calendar_id() != null
				|| (input.getDefault_location_calendar_name() != null && !input.getDefault_location_calendar_name().isEmpty())
				|| (input.getCalendar_applicability() != null && !input.getCalendar_applicability().isEmpty())
				|| (input.getTime_zone() != null && !input.getTime_zone().isEmpty());
		if (!hasAny) return;

		Optional<CompanyCalendarMapping> existingOpt = companyCalendarMappingRepository
				.findFirstByCompanyIdAndIsDefaultTrueAndStatusOrderByIdDesc(saved.getId(), "ACTIVE");
		CompanyCalendarMapping mapping = existingOpt.orElseGet(CompanyCalendarMapping::new);
		if (mapping.getId() == null) {
			mapping.setCreatedBy(userId);
		}
		mapping.setUpdatedBy(userId);
		if (accountId != null) {
			mapping.setAccountId(accountId);
		} else if (mapping.getAccountId() == null && saved.getAccountId() != null) {
			mapping.setAccountId(saved.getAccountId());
		}
		mapping.setCompanyId(saved.getId());
		mapping.setCompanyName(saved.getCompany_name());
		mapping.setCalendarId(input.getDefault_holiday_calendar_id());
		mapping.setCalendarName(input.getDefault_holiday_calendar_name());
		mapping.setLocationCalendarId(input.getDefault_location_calendar_id());
		mapping.setLocationCalendarName(input.getDefault_location_calendar_name());
		mapping.setApplicability(input.getCalendar_applicability() != null ? input.getCalendar_applicability() : "COMPANY_WIDE");
		mapping.setResolvedTimezone(input.getTime_zone());
		mapping.setIsDefault(true);
		mapping.setStatus("ACTIVE");
		companyCalendarMappingRepository.save(mapping);
	}

	private Company hydrateCalendarConfig(Company company) {
		if (company == null || company.getId() == null) return company;
		companyCalendarMappingRepository
				.findFirstByCompanyIdAndIsDefaultTrueAndStatusOrderByIdDesc(company.getId(), "ACTIVE")
				.ifPresent(m -> {
					company.setDefault_holiday_calendar_id(m.getCalendarId());
					company.setDefault_holiday_calendar_name(m.getCalendarName());
					company.setDefault_location_calendar_id(m.getLocationCalendarId());
					company.setDefault_location_calendar_name(m.getLocationCalendarName());
					company.setCalendar_applicability(m.getApplicability());
					company.setTime_zone(m.getResolvedTimezone());
				});
		return company;
	}

	private Long currentUserId() {
		try {
			return appUserService.getLoggedInUserId();
		} catch (Exception e) {
			return null;
		}
	}
}