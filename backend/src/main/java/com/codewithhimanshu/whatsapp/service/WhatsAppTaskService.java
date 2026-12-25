package com.codewithhimanshu.whatsapp.service;

import com.codewithhimanshu.whatsapp.entity.WhatsAppTask;
import com.codewithhimanshu.whatsapp.repository.WhatsAppTaskRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class WhatsAppTaskService {

	@Autowired
	private WhatsAppTaskRepository repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	public WhatsAppTask save(WhatsAppTask data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);
		return repository.save(data);
	}

	public List<WhatsAppTask> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return repository.findAll();
		return repository.findByAccountId(accountId);
	}

	public WhatsAppTask getById(Integer id) {
		return repository.findById(id).orElse(null);
	}

	public WhatsAppTask update(WhatsAppTask data, Integer id) {
		WhatsAppTask old = repository.findById(id).orElse(null);
		if (old == null)
			return data;
		if (data.getTask_title() != null)
			old.setTask_title(data.getTask_title());
		if (data.getGroup_id() != null)
			old.setGroup_id(data.getGroup_id());
		if (data.getAssigned_to() != null)
			old.setAssigned_to(data.getAssigned_to());
		if (data.getDue_date() != null)
			old.setDue_date(data.getDue_date());
		if (data.getPriority() != null)
			old.setPriority(data.getPriority());
		if (data.getStatus() != null)
			old.setStatus(data.getStatus());
		if (data.getSource_message() != null)
			old.setSource_message(data.getSource_message());
		if (data.getNotes() != null)
			old.setNotes(data.getNotes());
		return repository.save(old);
	}

	public void delete(Integer id) {
		repository.deleteById(id);
	}
}
