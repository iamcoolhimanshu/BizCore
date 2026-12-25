package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.CampaignRepository;
import com.codewithhimanshu.demo.Entity.Campaign;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class CampaignService {

	@Autowired
	private CampaignRepository Repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	public Campaign Savedata(Campaign data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);
		Long userId = currentUserId();
		if (data.getId() == null) {
			data.setCreatedBy(userId);
		}
		data.setUpdatedBy(userId);
		return Repository.save(data);
	}

	public List<Campaign> getdetails() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return Repository.findAll();
		return Repository.findByAccountId(accountId);
	}

	public List<Campaign> getByLeadId(Integer leadId) {
		return Repository.findByLeadId(leadId);
	}

	public Campaign getdetailsbyId(Integer id) {
		return Repository.findById(id).orElse(null);
	}

	public void delete_by_id(Integer id) {
		Repository.deleteById(id);
	}

	public Campaign update(Campaign data, Integer id) {
		Campaign old = Repository.findById(id).orElse(null);
		if (old == null)
			return data;

		if (data.getCampaign_name() != null)
			old.setCampaign_name(data.getCampaign_name());
		if (data.getType() != null)
			old.setType(data.getType());
		if (data.getStatus() != null)
			old.setStatus(data.getStatus());
		if (data.getStart_date() != null)
			old.setStart_date(data.getStart_date());
		if (data.getEnd_date() != null)
			old.setEnd_date(data.getEnd_date());
		if (data.getLeadId() != null)
			old.setLeadId(data.getLeadId());
		if (data.getProduct() != null)
			old.setProduct(data.getProduct());
		if (data.getCampaign_owner() != null)
			old.setCampaign_owner(data.getCampaign_owner());
		if (data.getNumbers_sent() != null)
			old.setNumbers_sent(data.getNumbers_sent());
		if (data.getExpected_response() != null)
			old.setExpected_response(data.getExpected_response());

		if (data.getTrigger_type() != null)
			old.setTrigger_type(data.getTrigger_type());
		if (data.getChannel() != null)
			old.setChannel(data.getChannel());
		if (data.getSegment_definition() != null)
			old.setSegment_definition(data.getSegment_definition());
		if (data.getLoyalty_tier_target() != null)
			old.setLoyalty_tier_target(data.getLoyalty_tier_target());
		if (data.getOffer_linked() != null)
			old.setOffer_linked(data.getOffer_linked());
		if (data.getCampaign_goal() != null)
			old.setCampaign_goal(data.getCampaign_goal());

		old.setUpdatedBy(currentUserId());

		return Repository.save(old);
	}

	private Long currentUserId() {
		try {
			return appUserService.getLoggedInUserId();
		} catch (Exception e) {
			return null;
		}
	}
}
