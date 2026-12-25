package com.codewithhimanshu.emailsequence.service;

import com.codewithhimanshu.emailsequence.entity.EmailContact;
import com.codewithhimanshu.emailsequence.repository.EmailContactRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class EmailContactService {

	@Autowired
	private EmailContactRepository repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	public EmailContact save(EmailContact data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);
		return repository.save(data);
	}

	public List<EmailContact> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return repository.findAll();
		return repository.findByAccountId(accountId);
	}

	public List<EmailContact> getByListId(String listId) {
		return repository.findByListId(listId);
	}

	public EmailContact getById(Integer id) {
		return repository.findById(id).orElse(null);
	}

	public EmailContact update(EmailContact data, Integer id) {
		EmailContact old = repository.findById(id).orElse(null);
		if (old == null)
			return data;
		if (data.getList_name() != null)
			old.setList_name(data.getList_name());
		if (data.getList_id() != null)
			old.setList_id(data.getList_id());
		if (data.getRecipient_email() != null)
			old.setRecipient_email(data.getRecipient_email());
		if (data.getFirst_name() != null)
			old.setFirst_name(data.getFirst_name());
		if (data.getLast_name() != null)
			old.setLast_name(data.getLast_name());
		if (data.getCompany() != null)
			old.setCompany(data.getCompany());
		if (data.getPhone() != null)
			old.setPhone(data.getPhone());
		if (data.getCustom_fields() != null)
			old.setCustom_fields(data.getCustom_fields());
		if (data.getStatus() != null)
			old.setStatus(data.getStatus());
		return repository.save(old);
	}

	public void delete(Integer id) {
		repository.deleteById(id);
	}
}
