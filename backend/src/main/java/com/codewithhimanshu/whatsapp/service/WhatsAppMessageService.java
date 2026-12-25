package com.codewithhimanshu.whatsapp.service;

import com.codewithhimanshu.whatsapp.entity.WhatsAppMessage;
import com.codewithhimanshu.whatsapp.repository.WhatsAppMessageRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class WhatsAppMessageService {

	@Autowired
	private WhatsAppMessageRepository repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	public WhatsAppMessage save(WhatsAppMessage data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);
		return repository.save(data);
	}

	public List<WhatsAppMessage> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return repository.findAll();
		return repository.findByAccountId(accountId);
	}

	public List<WhatsAppMessage> getByGroupId(String groupId) {
		return repository.findByGroupId(groupId);
	}

	public WhatsAppMessage getById(Integer id) {
		return repository.findById(id).orElse(null);
	}

	public WhatsAppMessage update(WhatsAppMessage data, Integer id) {
		WhatsAppMessage old = repository.findById(id).orElse(null);
		if (old == null)
			return data;
		if (data.getGroup_id() != null)
			old.setGroup_id(data.getGroup_id());
		if (data.getSender_name() != null)
			old.setSender_name(data.getSender_name());
		if (data.getMessage_text() != null)
			old.setMessage_text(data.getMessage_text());
		if (data.getMessage_category() != null)
			old.setMessage_category(data.getMessage_category());
		if (data.getPriority() != null)
			old.setPriority(data.getPriority());
		if (data.getMessage_date() != null)
			old.setMessage_date(data.getMessage_date());
		if (data.getResponse_status() != null)
			old.setResponse_status(data.getResponse_status());
		if (data.getAssigned_to() != null)
			old.setAssigned_to(data.getAssigned_to());
		if (data.getNotes() != null)
			old.setNotes(data.getNotes());
		return repository.save(old);
	}

	public void delete(Integer id) {
		repository.deleteById(id);
	}
}
