package com.codewithhimanshu.whatsapp.service;

import com.codewithhimanshu.whatsapp.entity.WhatsAppGroup;
import com.codewithhimanshu.whatsapp.repository.WhatsAppGroupRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class WhatsAppGroupService {

	@Autowired
	private WhatsAppGroupRepository repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	public WhatsAppGroup save(WhatsAppGroup data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);
		return repository.save(data);
	}

	public List<WhatsAppGroup> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return repository.findAll();
		return repository.findByAccountId(accountId);
	}

	public WhatsAppGroup getById(Integer id) {
		return repository.findById(id).orElse(null);
	}

	public WhatsAppGroup update(WhatsAppGroup data, Integer id) {
		WhatsAppGroup old = repository.findById(id).orElse(null);
		if (old == null)
			return data;
		if (data.getGroup_name() != null)
			old.setGroup_name(data.getGroup_name());
		if (data.getWa_number() != null)
			old.setWa_number(data.getWa_number());
		if (data.getAccount_name() != null)
			old.setAccount_name(data.getAccount_name());
		if (data.getDeal_stage() != null)
			old.setDeal_stage(data.getDeal_stage());
		if (data.getOwner() != null)
			old.setOwner(data.getOwner());
		if (data.getRegion() != null)
			old.setRegion(data.getRegion());
		if (data.getStatus() != null)
			old.setStatus(data.getStatus());
		if (data.getGroup_type() != null)
			old.setGroup_type(data.getGroup_type());
		if (data.getDescription() != null)
			old.setDescription(data.getDescription());
		return repository.save(old);
	}

	public void delete(Integer id) {
		repository.deleteById(id);
	}
}
