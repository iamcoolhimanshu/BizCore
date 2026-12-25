package com.codewithhimanshu.emailsequence.service;

import com.codewithhimanshu.emailsequence.entity.EmailSequence;
import com.codewithhimanshu.emailsequence.repository.EmailSequenceRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class EmailSequenceService {

	@Autowired
	private EmailSequenceRepository repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	public EmailSequence save(EmailSequence data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);
		return repository.save(data);
	}

	public List<EmailSequence> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return repository.findAll();
		return repository.findByAccountId(accountId);
	}

	public EmailSequence getById(Integer id) {
		return repository.findById(id).orElse(null);
	}

	public EmailSequence update(EmailSequence data, Integer id) {
		EmailSequence old = repository.findById(id).orElse(null);
		if (old == null)
			return data;
		if (data.getSequence_name() != null)
			old.setSequence_name(data.getSequence_name());
		if (data.getCampaign_id() != null)
			old.setCampaign_id(data.getCampaign_id());
		if (data.getFrom_name() != null)
			old.setFrom_name(data.getFrom_name());
		if (data.getFrom_email() != null)
			old.setFrom_email(data.getFrom_email());
		if (data.getReply_to_email() != null)
			old.setReply_to_email(data.getReply_to_email());
		if (data.getStatus() != null)
			old.setStatus(data.getStatus());
		if (data.getTrigger_type() != null)
			old.setTrigger_type(data.getTrigger_type());
		if (data.getDescription() != null)
			old.setDescription(data.getDescription());
		if (data.getAb_test_variant() != null)
			old.setAb_test_variant(data.getAb_test_variant());

		if (data.getAbTest() != null)
			old.setAbTest(data.getAbTest());
		return repository.save(old);
	}

	public void delete(Integer id) {
		repository.deleteById(id);
	}
}
