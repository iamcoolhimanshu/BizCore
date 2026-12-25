package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.LoyaltyProgramRepository;
import com.codewithhimanshu.demo.Entity.LoyaltyProgram;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class LoyaltyProgramService {

	@Autowired
	private LoyaltyProgramRepository repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	public LoyaltyProgram savedata(LoyaltyProgram data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);
		return repository.save(data);
	}

	public List<LoyaltyProgram> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
	}

	public LoyaltyProgram getById(Integer id) {
		return repository.findById(id).orElse(null);
	}

	public void deleteById(Integer id) {
		repository.deleteById(id);
	}

	public LoyaltyProgram update(LoyaltyProgram data, Integer id) {
		LoyaltyProgram old = repository.findById(id).orElse(null);
		if (old == null)
			return data;
		if (data.getTier_name() != null)
			old.setTier_name(data.getTier_name());
		if (data.getTier_color() != null)
			old.setTier_color(data.getTier_color());
		if (data.getSpend_min() != null)
			old.setSpend_min(data.getSpend_min());
		if (data.getSpend_max() != null)
			old.setSpend_max(data.getSpend_max());
		if (data.getEarn_rate() != null)
			old.setEarn_rate(data.getEarn_rate());
		if (data.getRedeem_rate() != null)
			old.setRedeem_rate(data.getRedeem_rate());
		if (data.getExpiry_months() != null)
			old.setExpiry_months(data.getExpiry_months());
		if (data.getLoyalty_id() != null)
			old.setLoyalty_id(data.getLoyalty_id());
		if (data.getContact_name() != null)
			old.setContact_name(data.getContact_name());
		if (data.getContact_id() != null)
			old.setContact_id(data.getContact_id());
		if (data.getCurrent_tier() != null)
			old.setCurrent_tier(data.getCurrent_tier());
		if (data.getPoints_balance() != null)
			old.setPoints_balance(data.getPoints_balance());
		if (data.getPoints_earned() != null)
			old.setPoints_earned(data.getPoints_earned());
		if (data.getPoints_redeemed() != null)
			old.setPoints_redeemed(data.getPoints_redeemed());
		return repository.save(old);
	}
}
