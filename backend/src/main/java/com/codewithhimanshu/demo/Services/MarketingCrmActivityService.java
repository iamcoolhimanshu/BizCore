package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.MarketingCrmActivityRepository;
import com.codewithhimanshu.demo.Entity.MarketingCrmActivity;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class MarketingCrmActivityService {

	@Autowired
	private MarketingCrmActivityRepository repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	public MarketingCrmActivity save(MarketingCrmActivity data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);
		if (data.getStatus() == null || data.getStatus().isBlank())
			data.setStatus("Scheduled");
		// Compute ROI if budget data available
		if (data.getBudget_spent() != null && data.getBudget_spent() > 0 && data.getRevenue_attributed() != null) {
			data.setRoi((data.getRevenue_attributed() - data.getBudget_spent()) / data.getBudget_spent() * 100);
		}
		return repository.save(data);
	}

	public List<MarketingCrmActivity> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
	}

	public List<MarketingCrmActivity> getByStatus(String status) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findByAccountIdAndStatus(accountId, status);
	}

	public List<MarketingCrmActivity> getByType(String type) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findByAccountIdAndActivityType(accountId, type);
	}

	public List<MarketingCrmActivity> search(String q) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.searchByAccountId(accountId, q);
	}

	public Double getTotalRevenue() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? 0.0 : repository.sumRevenueByAccountId(accountId);
	}

	public Long getTotalReach() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? 0L : repository.sumReachByAccountId(accountId);
	}

	public MarketingCrmActivity getById(Integer id) {
		return repository.findById(id).orElse(null);
	}

	public void deleteById(Integer id) {
		repository.deleteById(id);
	}

	public MarketingCrmActivity update(MarketingCrmActivity data, Integer id) {
		MarketingCrmActivity old = repository.findById(id).orElse(null);
		if (old == null)
			return data;

		if (data.getActivity_ref() != null)
			old.setActivity_ref(data.getActivity_ref());
		if (data.getActivity_type() != null)
			old.setActivity_type(data.getActivity_type());
		if (data.getCampaign_id() != null)
			old.setCampaign_id(data.getCampaign_id());
		if (data.getCampaign_name() != null)
			old.setCampaign_name(data.getCampaign_name());
		if (data.getCampaign_type() != null)
			old.setCampaign_type(data.getCampaign_type());
		if (data.getSegment_name() != null)
			old.setSegment_name(data.getSegment_name());
		if (data.getTarget_count() != null)
			old.setTarget_count(data.getTarget_count());
		if (data.getReached_count() != null)
			old.setReached_count(data.getReached_count());
		if (data.getOpened_count() != null)
			old.setOpened_count(data.getOpened_count());
		if (data.getClicked_count() != null)
			old.setClicked_count(data.getClicked_count());
		if (data.getConverted_count() != null)
			old.setConverted_count(data.getConverted_count());
		if (data.getUnsubscribed_count() != null)
			old.setUnsubscribed_count(data.getUnsubscribed_count());
		if (data.getBounced_count() != null)
			old.setBounced_count(data.getBounced_count());
		if (data.getDelivery_rate() != null)
			old.setDelivery_rate(data.getDelivery_rate());
		if (data.getOpen_rate() != null)
			old.setOpen_rate(data.getOpen_rate());
		if (data.getClick_rate() != null)
			old.setClick_rate(data.getClick_rate());
		if (data.getConversion_rate() != null)
			old.setConversion_rate(data.getConversion_rate());
		if (data.getContact_id() != null)
			old.setContact_id(data.getContact_id());
		if (data.getContact_name() != null)
			old.setContact_name(data.getContact_name());
		if (data.getLead_score_before() != null)
			old.setLead_score_before(data.getLead_score_before());
		if (data.getLead_score_after() != null)
			old.setLead_score_after(data.getLead_score_after());
		if (data.getScore_delta() != null)
			old.setScore_delta(data.getScore_delta());
		if (data.getTrigger_event() != null)
			old.setTrigger_event(data.getTrigger_event());
		if (data.getAutomation_rule_id() != null)
			old.setAutomation_rule_id(data.getAutomation_rule_id());
		if (data.getAutomation_rule_name() != null)
			old.setAutomation_rule_name(data.getAutomation_rule_name());
		if (data.getAction_taken() != null)
			old.setAction_taken(data.getAction_taken());
		if (data.getAb_variant() != null)
			old.setAb_variant(data.getAb_variant());
		if (data.getAb_winner() != null)
			old.setAb_winner(data.getAb_winner());
		if (data.getStatus() != null)
			old.setStatus(data.getStatus());
		if (data.getScheduled_at() != null)
			old.setScheduled_at(data.getScheduled_at());
		if (data.getStarted_at() != null)
			old.setStarted_at(data.getStarted_at());
		if (data.getCompleted_at() != null)
			old.setCompleted_at(data.getCompleted_at());
		if (data.getPriority() != null)
			old.setPriority(data.getPriority());
		if (data.getBudget_allocated() != null)
			old.setBudget_allocated(data.getBudget_allocated());
		if (data.getBudget_spent() != null)
			old.setBudget_spent(data.getBudget_spent());
		if (data.getRevenue_attributed() != null)
			old.setRevenue_attributed(data.getRevenue_attributed());
		if (data.getNotes() != null)
			old.setNotes(data.getNotes());
		if (data.getTags_json() != null)
			old.setTags_json(data.getTags_json());

		// Recompute ROI
		if (old.getBudget_spent() != null && old.getBudget_spent() > 0 && old.getRevenue_attributed() != null) {
			old.setRoi((old.getRevenue_attributed() - old.getBudget_spent()) / old.getBudget_spent() * 100);
		}

		return repository.save(old);
	}
}
