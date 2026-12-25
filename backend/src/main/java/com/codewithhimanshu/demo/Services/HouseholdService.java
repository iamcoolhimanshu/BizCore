package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.HouseholdRepository;
import com.codewithhimanshu.demo.Entity.Household;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class HouseholdService {

	@Autowired
	private HouseholdRepository repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	public Household savedata(Household data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);
		return repository.save(data);
	}

	public List<Household> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
	}

	public Household getById(Integer id) {
		return repository.findById(id).orElse(null);
	}

	public void deleteById(Integer id) {
		repository.deleteById(id);
	}

	public Household update(Household data, Integer id) {
		Household old = repository.findById(id).orElse(null);
		if (old == null)
			return data;
		if (data.getHousehold_ref() != null)
			old.setHousehold_ref(data.getHousehold_ref());
		if (data.getHousehold_name() != null)
			old.setHousehold_name(data.getHousehold_name());
		if (data.getPrimary_contact() != null)
			old.setPrimary_contact(data.getPrimary_contact());
		if (data.getPrimary_contact_id() != null)
			old.setPrimary_contact_id(data.getPrimary_contact_id());
		if (data.getMembers_json() != null)
			old.setMembers_json(data.getMembers_json());
		if (data.getShared_wallet() != null)
			old.setShared_wallet(data.getShared_wallet());
		if (data.getPreferred_channel() != null)
			old.setPreferred_channel(data.getPreferred_channel());
		if (data.getPreferred_store() != null)
			old.setPreferred_store(data.getPreferred_store());
		if (data.getTotal_spend() != null)
			old.setTotal_spend(data.getTotal_spend());
		if (data.getTotal_orders() != null)
			old.setTotal_orders(data.getTotal_orders());
		return repository.save(old);
	}
}
