package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.DocumentSequence.service.DocumentSequence_Service;
import com.codewithhimanshu.currency.service.CurrencyService;
import com.codewithhimanshu.deals.service.DealTimelineService;
import com.codewithhimanshu.demo.Repository.DealsRepository;
import com.codewithhimanshu.demo.Entity.Deals;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class DealsService {

	@Autowired
	private DealsRepository Repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	@Autowired
	private DocumentSequence_Service documentSequenceService;

	@Autowired
	private CurrencyService currencyService;

	@Autowired(required = false)
	private CartService cartService;

	// ✅ FIX: Inject DealTimelineService to log DEAL_CREATED and DEAL_UPDATED
	@Autowired(required = false)
	private DealTimelineService dealTimelineService;

	public Deals Savedata(Deals data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null) {
			data.setAccountId(accountId);
		}

		Long userId = currentUserId();
		if (data.getId() == null) {
			data.setCreatedBy(userId);
		}
		data.setUpdatedBy(userId);

		boolean isNew = (data.getId() == null);

		if (isNew && (data.getSequenceNo() == null || data.getSequenceNo().isBlank())) {
			try {
				String seqNo = documentSequenceService.generateNext("DEAL");
				data.setSequenceNo(seqNo);
			} catch (Exception e) {
			}
		}

		if (data.getQuantity() != null && data.getQuantity().trim().isEmpty()) {
			data.setQuantity(null);
		}
		if (data.getPer_unit_cost() != null && data.getPer_unit_cost().trim().isEmpty()) {
			data.setPer_unit_cost(null);
		}

		Deals saved = Repository.save(data);

		// ✅ FIX: Log DEAL_CREATED on new deal, DEAL_UPDATED on edit
		if (dealTimelineService != null) {
			try {
				if (isNew) {
					dealTimelineService.logDealCreated(saved.getId(), saved.getDeal_name(), saved.getDeal_owner(),
							saved.getStage());
				} else {
					dealTimelineService.log(saved.getId(), "DEAL_UPDATED", "Deal Updated",
							"Deal \"" + saved.getDeal_name() + "\" was updated", saved.getDeal_owner(), null,
							"Stage: " + saved.getStage(), java.time.LocalDateTime.now(), "deal", "Deal", "updated");
				}
			} catch (Exception ignored) {
			}
		}

		if (cartService != null && saved.getId() != null) {
			try {

				String cartRef = (saved.getSequenceNo() != null && !saved.getSequenceNo().isBlank())
						? saved.getSequenceNo()
						: "DEAL-" + saved.getId();

				Double cartValue = saved.getOpportunity_amount() != null ? saved.getOpportunity_amount().doubleValue()
						: saved.getAmount();

				Integer itemCount = 1;
				if (saved.getQuantity() != null && !saved.getQuantity().isBlank()) {
					try {
						itemCount = Integer.parseInt(saved.getQuantity().trim());
					} catch (NumberFormatException ignored) {
					}
				}

				String cartStatus = (Boolean.TRUE.equals(saved.getWon()) || Boolean.TRUE.equals(saved.getClosed()))
						? "Converted"
						: "Active";

				cartService.createFromOrder(cartRef, null, saved.getContact_name(), "Order", itemCount, cartValue, null,
						null, cartStatus, accountId);
			} catch (Exception ignored) {

			}
		}

		return saved;
	}

	public List<Deals> getdetails() {
		Long accountId = appUserService.getLoggedInUserAccountId();

		if (accountId == null) {
			return Repository.findAll();
		}
		return Repository.findByAccountId(accountId);
	}

	public Deals getdetailsbyId(Integer id) {
		return Repository.findById(id).get();
	}

	public List<Deals> getByAccountId(Long accountId) {
		return Repository.findByAccountId(accountId);
	}

	public void delete_by_id(Integer id) {
		Repository.deleteById(id);
	}

	public Deals update(Deals data, Integer id) {
		Deals old = Repository.findById(id).get();

		String oldCurrency = old.getCurrency();
		java.math.BigDecimal oldRate = old.getExchange_rate();

		old.setDeal_owner(data.getDeal_owner());
		old.setPer_unit_cost(data.getPer_unit_cost());
		old.setDescription(data.getDescription());
		old.setCampaign_source(data.getCampaign_source());
		old.setPriority(data.getPriority());
		old.setPipline(data.getPipline());
		old.setAmount(data.getAmount());
		old.setProduct(data.getProduct());
		old.setQuantity(data.getQuantity());
		old.setLead_scale(data.getLead_scale());
		old.setManager(data.getManager());
		old.setClosing_date(data.getClosing_date());
		old.setSap_customer_code(data.getSap_customer_code());
		old.setContact_name(data.getContact_name());
		old.setReason_for_lost(data.getReason_for_lost());
		old.setDeal_name(data.getDeal_name());
		old.setExchange_rate(data.getExchange_rate());
		old.setDealer_assigned(data.getDealer_assigned());
		old.setCurrency(data.getCurrency());
		old.setLead_source(data.getLead_source());
		old.setStage(data.getStage());
		old.setCompany_name(data.getCompany_name());
		old.setSecondary_contacts(data.getSecondary_contacts());
		old.setCurrent_stage_name(data.getCurrent_stage_name());
		old.setCurrent_stage_code(data.getCurrent_stage_code());
		old.setPipeline_snapshot_json(data.getPipeline_snapshot_json());
		old.setCurrent_stage_index(data.getCurrent_stage_index());
		old.setTotal_stages(data.getTotal_stages());
		old.setWon(data.getWon());
		old.setLost(data.getLost());
		old.setClosed(data.getClosed());

		if (data.getOpportunity_from() != null)
			old.setOpportunity_from(data.getOpportunity_from());
		if (data.getOpportunity_type() != null)
			old.setOpportunity_type(data.getOpportunity_type());
		if (data.getProspect_name() != null)
			old.setProspect_name(data.getProspect_name());
		if (data.getProbability() != null)
			old.setProbability(data.getProbability());
		if (data.getTerritory() != null)
			old.setTerritory(data.getTerritory());
		if (data.getNo_of_employees() != null)
			old.setNo_of_employees(data.getNo_of_employees());
		if (data.getIndustry() != null)
			old.setIndustry(data.getIndustry());
		if (data.getMarket_segment() != null)
			old.setMarket_segment(data.getMarket_segment());
		if (data.getCity() != null)
			old.setCity(data.getCity());
		if (data.getAnnual_revenue() != null)
			old.setAnnual_revenue(data.getAnnual_revenue());
		if (data.getFax() != null)
			old.setFax(data.getFax());
		if (data.getContact_email() != null)
			old.setContact_email(data.getContact_email());
		if (data.getContact_phone() != null)
			old.setContact_phone(data.getContact_phone());
		if (data.getDesignation() != null)
			old.setDesignation(data.getDesignation());
		if (data.getAddress_street1() != null)
			old.setAddress_street1(data.getAddress_street1());
		if (data.getAddress_street2() != null)
			old.setAddress_street2(data.getAddress_street2());
		if (data.getAddress_city() != null)
			old.setAddress_city(data.getAddress_city());
		if (data.getAddress_state() != null)
			old.setAddress_state(data.getAddress_state());
		if (data.getAddress_country() != null)
			old.setAddress_country(data.getAddress_country());
		if (data.getAddress_pincode() != null)
			old.setAddress_pincode(data.getAddress_pincode());
		if (data.getOpportunity_amount() != null)
			old.setOpportunity_amount(data.getOpportunity_amount());
		if (data.getWhatsapp() != null)
			old.setWhatsapp(data.getWhatsapp());
		if (data.getExpected_closing_date() != null)
			old.setExpected_closing_date(data.getExpected_closing_date());

		old.setUpdatedBy(currentUserId());

		Deals saved = Repository.save(old);

		if (cartService != null) {
			try {
				String cartRef = (saved.getSequenceNo() != null && !saved.getSequenceNo().isBlank())
						? saved.getSequenceNo()
						: "DEAL-" + saved.getId();

				Double cartValue = saved.getOpportunity_amount() != null ? saved.getOpportunity_amount().doubleValue()
						: saved.getAmount();

				Integer itemCount = 1;
				if (saved.getQuantity() != null && !saved.getQuantity().isBlank()) {
					try {
						itemCount = Integer.parseInt(saved.getQuantity().trim());
					} catch (NumberFormatException ignored) {
					}
				}

				String cartStatus;
				if (Boolean.TRUE.equals(saved.getWon()) || Boolean.TRUE.equals(saved.getClosed())) {
					cartStatus = "Converted";
				} else if (Boolean.TRUE.equals(saved.getLost())) {
					cartStatus = "Abandoned";
				} else {
					cartStatus = "Active";
				}

				Long accountId = appUserService.getLoggedInUserAccountId();
				cartService.createFromOrder(cartRef, null, saved.getContact_name(), "Order", itemCount, cartValue, null,
						null, cartStatus, accountId);
			} catch (Exception ignored) {

			}
		}

		String newCurrency = saved.getCurrency();
		if (newCurrency != null && !newCurrency.equals(oldCurrency)) {
			try {
				java.math.BigDecimal oldRateBD = oldRate;
				java.math.BigDecimal newRateBD = saved.getExchange_rate() != null ? saved.getExchange_rate()
						: java.math.BigDecimal.ONE;
				String changedBy = saved.getDeal_owner() != null ? saved.getDeal_owner() : "System";
				currencyService.logCurrencyChange("DEAL", Long.valueOf(saved.getId()), oldCurrency, newCurrency,
						oldRateBD, newRateBD, "OVERRIDE", changedBy);
			} catch (Exception ignored) {
			}
		}

		return saved;
	}

	private Long currentUserId() {
		try {
			return appUserService.getLoggedInUserId();
		} catch (Exception e) {
			return null;
		}
	}
}