package com.codewithhimanshu.emailsequence.service;

import com.codewithhimanshu.emailsequence.entity.EmailStep;
import com.codewithhimanshu.emailsequence.repository.EmailStepRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class EmailStepService {

	@Autowired
	private EmailStepRepository repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	public EmailStep save(EmailStep data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);
		return repository.save(data);
	}

	public List<EmailStep> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return repository.findAll();
		return repository.findByAccountId(accountId);
	}

	public List<EmailStep> getBySequenceId(String sequenceId) {
		return repository.findBySequenceIdOrderByEmailOrderAsc(sequenceId);
	}

	public EmailStep getById(Integer id) {
		return repository.findById(id).orElse(null);
	}

	public EmailStep update(EmailStep data, Integer id) {
		EmailStep old = repository.findById(id).orElse(null);
		if (old == null)
			return data;
		if (data.getSequence_id() != null)
			old.setSequence_id(data.getSequence_id());
		if (data.getEmail_subject() != null)
			old.setEmail_subject(data.getEmail_subject());
		if (data.getEmail_body() != null)
			old.setEmail_body(data.getEmail_body());
		if (data.getSend_delay_days() != null)
			old.setSend_delay_days(data.getSend_delay_days());
		if (data.getTrigger_type() != null)
			old.setTrigger_type(data.getTrigger_type());
		if (data.getEmail_order() != null)
			old.setEmail_order(data.getEmail_order());
		if (data.getFrom_name() != null)
			old.setFrom_name(data.getFrom_name());
		if (data.getFrom_email() != null)
			old.setFrom_email(data.getFrom_email());
		if (data.getNotes() != null)
			old.setNotes(data.getNotes());

		if (data.getActive() != null)
			old.setActive(data.getActive());
		return repository.save(old);
	}

	public void delete(Integer id) {
		repository.deleteById(id);
	}
}
